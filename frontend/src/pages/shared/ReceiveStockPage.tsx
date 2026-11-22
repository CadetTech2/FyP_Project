import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  QrCode,
  CheckCircle2,
  XCircle,
  Truck,
  Package,
  Calendar,
  Building2,
  UserCheck,
  AlertTriangle,
  ArrowRight,
  Boxes,
  Compass,
  FileCheck2,
  ShieldCheck,
  Clock,
  Sparkles
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { QRScannerModal } from '../../components/common/QRScannerModal';
import { Transfer } from '../../types';

export const ReceiveStockPage: React.FC = () => {
  const { transfers, receiveStock, rejectStock, batches, getBatchById } = useData();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<Transfer | null>(null);
  const [receivedQty, setReceivedQty] = useState<number>(0);
  const [rejectReason, setRejectReason] = useState<string>('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Incoming shipments addressed to this logged in user
  const incomingTransfers = transfers.filter(
    (t) => currentUser && t.receiverId === currentUser.participantId
  );
  const pendingIncoming = incomingTransfers.filter((t) => t.status === 'DISPATCHED');
  const pastIncoming = incomingTransfers.filter((t) => t.status !== 'DISPATCHED');

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // Called when QR code is scanned or entered
  const handleQRScanSuccess = (batchId: string) => {
    // Find pending transfer for this batch and this user
    const matched = transfers.find(
      (t) =>
        t.batchId.toUpperCase() === batchId.toUpperCase() &&
        t.receiverId === currentUser?.participantId &&
        t.status === 'DISPATCHED'
    );

    if (matched) {
      setSelectedTransfer(matched);
      setReceivedQty(matched.dispatchedQuantity);
      showNotification('success', `Found pending shipment for Batch ${batchId} from ${matched.senderName}!`);
    } else {
      // Check if there is ANY transfer for this batch addressed to someone else
      const otherTransfer = transfers.find(
        (t) => t.batchId.toUpperCase() === batchId.toUpperCase() && t.status === 'DISPATCHED'
      );

      if (otherTransfer && otherTransfer.receiverId !== currentUser?.participantId) {
        showNotification(
          'error',
          `Security Notice: Batch ${batchId} is addressed to ${otherTransfer.receiverName} (${otherTransfer.receiverId}), not your account (${currentUser?.participantId}). You cannot accept another participant's shipment.`
        );
      } else {
        showNotification(
          'error',
          `No pending dispatched shipment found for Batch ${batchId} addressed to your account (${currentUser?.participantId}).`
        );
      }
    }
  };

  const handleSelectTransferToReview = (transfer: Transfer) => {
    setSelectedTransfer(transfer);
    setReceivedQty(transfer.dispatchedQuantity);
  };

  const handleConfirmReceive = async () => {
    if (!selectedTransfer || !currentUser) return;

    const result = await receiveStock(selectedTransfer.transferId, currentUser, receivedQty);

    if (result.success) {
      showNotification('success', result.message || 'Shipment accepted and verified successfully!');
      setSelectedTransfer(null);
    } else {
      showNotification('error', result.message || 'Failed to accept shipment.');
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTransfer || !currentUser) return;

    const result = await rejectStock(
      selectedTransfer.transferId,
      currentUser,
      rejectReason || 'Packaging seal broken or quantity mismatch at delivery.'
    );

    if (result.success) {
      showNotification('success', result.message || 'Shipment rejected.');
      setRejectModalOpen(false);
      setSelectedTransfer(null);
      setRejectReason('');
    } else {
      showNotification('error', result.message || 'Failed to reject shipment.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 max-w-5xl mx-auto min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Receive Stock via QR Code
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Physical receipt verification: Scan product batch QR to inspect cargo waybill, verify quantities, and intake into inventory
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/inventory"
            className="w-full sm:w-auto min-h-[44px] justify-center px-3.5 py-2 active:bg-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>View Current Inventory</span>
          </Link>
        </div>
      </div>

      {/* Prominent Action Banner as specified in prompt: "SCAN QR TO RECEIVE STOCK" */}
      <div className="bg-gradient-to-r from-emerald-700 via-brand-medium to-brand-dark rounded-2xl p-4 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-emerald-500/30">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-brand-mint text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            <span>Authorized Inbound Cargo Verification</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-black tracking-tight">
            Incoming Shipment Arrival?
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 max-w-lg">
            Scan the QR label affixed to the delivery pallets or fertilizer bags to pull up the transfer manifest and confirm your inventory intake.
          </p>
        </div>

        <div className="w-full md:w-auto">
          <button
            onClick={() => setScannerOpen(true)}
            className="w-full sm:w-auto min-h-[56px] px-5 sm:px-8 py-4 bg-emerald-400 hover:bg-emerald-300 active:bg-emerald-500 text-brand-dark font-black text-sm uppercase tracking-wider rounded-2xl transition-all shadow-lg hover:shadow-xl lg:hover:scale-105 flex items-center justify-center gap-3"
          >
            <QrCode className="w-6 h-6 text-brand-dark" />
            <span>SCAN QR TO RECEIVE STOCK</span>
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div
          className={`p-4 rounded-xl text-sm font-bold break-words flex items-start gap-2.5 animate-in slide-in-from-top-2 ${
            notification.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          )}
          <span role="alert" className="mt-0.5 min-w-0 break-words">{notification.message}</span>
        </div>
      )}

      {/* Verification Modal / Review Card for Selected Transfer */}
      {selectedTransfer && (
        <div className="bg-white rounded-2xl shadow-xl border-2 border-emerald-500 overflow-hidden">
          <div className="bg-brand-dark text-white p-3 sm:p-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-black">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm sm:text-base">Check Delivery Details</h3>
                <p className="text-xs text-brand-mint font-mono break-all">Transfer ID: {selectedTransfer.transferId}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedTransfer(null)}
              aria-label="Close"
              className="touch-btn flex-shrink-0 w-11 h-11 rounded-xl text-slate-300 hover:text-white active:bg-white/10 font-bold text-lg"
            >
              ✕
            </button>
          </div>

          <div className="p-4 sm:p-8 space-y-4 sm:space-y-6">
            <ol className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-emerald-800">
              <li>1. Batch found ✓</li><li>2. Check sender</li><li>3. Check quantity</li><li>4. Accept or Reject</li>
            </ol>
            {/* Cargo Details */}
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 uppercase font-bold text-[10px] block">Product Name</span>
                <span className="font-bold text-slate-900 text-sm break-words">{selectedTransfer.productName}</span>
              </div>
              <div>
                <span className="text-slate-400 uppercase font-bold text-[10px] block">Batch ID</span>
                <span className="font-mono font-bold text-brand text-sm break-all">{selectedTransfer.batchId}</span>
              </div>
              <div>
                <span className="text-slate-400 uppercase font-bold text-[10px] block">Dispatched Quantity</span>
                <span className="font-bold text-slate-900 text-sm">
                  {selectedTransfer.dispatchedQuantity.toLocaleString()} {selectedTransfer.unit}
                </span>
              </div>
              <div>
                <span className="text-slate-400 uppercase font-bold text-[10px] block">Sender (check this is who you expect)</span>
                <span className="font-bold text-slate-900 text-sm break-words block">
                  {selectedTransfer.senderName}
                </span>
              </div>
            </div>

            {/* Logistics & Driver */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Transit Vehicle</span>
                <span className="font-bold text-slate-800 break-words">{selectedTransfer.shipmentVehicleNo || 'Freight Carrier'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Driver / Carrier</span>
                <span className="font-bold text-slate-800 break-words">{selectedTransfer.driverName || 'Authorized Logistics'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-bold uppercase text-[10px] block">Dispatch Date</span>
                <span className="font-bold text-slate-800">
                  {new Date(selectedTransfer.dispatchedAt).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Confirm Received Quantity input */}
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl">
              <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1">
                Confirm Physically Received Quantity ({selectedTransfer.unit}) *
              </label>
              <div className="relative w-full sm:max-w-xs">
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={selectedTransfer.dispatchedQuantity}
                  value={receivedQty}
                  onChange={(e) => setReceivedQty(Number(e.target.value))}
                  className="w-full h-12 px-3 pr-16 bg-white border border-emerald-300 rounded-xl text-base font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
                <span className="absolute right-3 top-3.5 text-xs pointer-events-none font-bold text-slate-400">
                  {selectedTransfer.unit}
                </span>
              </div>
              <p className="text-[11px] text-emerald-700 mt-1">
                Verify that bag counts match the physical delivery. Click Confirm to accept into inventory.
              </p>
            </div>

            {/* Security Notice: Explicit user action requirement */}
            <div className="p-3 bg-slate-100 rounded-xl text-[11px] text-slate-600">
              <span className="font-bold text-slate-800">Regulatory Security Rule: </span>
              Scanning the QR code alone does not confirm receipt. The logged-in recipient ({currentUser?.fullName}) must explicitly confirm this transaction below.
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRejectModalOpen(true)}
                className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 border border-rose-300 text-rose-700 hover:bg-rose-50 active:bg-rose-100 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                <span>Reject Shipment</span>
              </button>

              <div className="flex flex-col-reverse sm:flex-row gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSelectedTransfer(null)}
                  className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 active:bg-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReceive}
                  className="w-full sm:w-auto min-h-[52px] px-6 py-3 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-extrabold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Accept Delivery</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Incoming Shipments Pending Acceptance Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              Incoming Shipments Addressed to You ({pendingIncoming.length})
            </h3>
            <p className="text-xs text-slate-500">
              Dispatched stock currently in transit waiting for your QR receipt confirmation
            </p>
          </div>
        </div>

        {pendingIncoming.length === 0 ? (
          <div className="p-8 sm:p-12 text-center text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-80" />
            <h4 className="font-bold text-sm text-slate-800">No Pending Inbound Shipments</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              All transfers addressed to your account have been received and verified.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingIncoming.map((t) => (
              <div
                key={t.transferId}
                className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-xs text-brand">{t.transferId}</span>
                    <span className="font-mono text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded break-all">
                      Batch: {t.batchId}
                    </span>
                    <StatusBadge type="transfer" status={t.status} size="sm" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 break-words">{t.productName}</h4>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                    <span>
                      Sender: <strong className="text-slate-800">{t.senderName}</strong>
                    </span>
                    <span>
                      Quantity: <strong className="text-emerald-700">{t.dispatchedQuantity.toLocaleString()} {t.unit}</strong>
                    </span>
                    <span>
                      Dispatched: {new Date(t.dispatchedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSelectTransferToReview(t)}
                    className="flex-1 md:flex-none justify-center min-h-[44px] active:bg-emerald-700 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Review & Accept</span>
                  </button>
                  <Link
                    to={`/trace/${encodeURIComponent(t.batchId)}`}
                    className="min-h-[44px] inline-flex items-center px-4 py-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                  >
                    Trace
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Completed Receipts Table */}
      {pastIncoming.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider">
              Previously Received Inbound Shipments
            </h3>
          </div>
          <div className="md:hidden divide-y divide-slate-100">
            {pastIncoming.map((t) => (
              <div key={t.transferId} className="p-4 space-y-1 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-sm text-slate-900 break-words min-w-0">{t.productName}</span>
                  <StatusBadge type="transfer" status={t.status} size="sm" />
                </div>
                <p className="font-mono text-slate-600 break-all">{t.batchId}</p>
                <p className="text-slate-700">Qty: <strong>{t.receivedQuantity?.toLocaleString() || t.dispatchedQuantity.toLocaleString()} {t.unit}</strong></p>
                <details className="text-slate-500">
                  <summary className="cursor-pointer min-h-[32px] py-1 font-semibold text-brand">More details</summary>
                  <p>Transfer: <span className="font-mono">{t.transferId}</span></p>
                  <p>Sender: {t.senderName}</p>
                  <p>Received: {t.receivedAt ? new Date(t.receivedAt).toLocaleDateString() : 'N/A'}</p>
                </details>
              </div>
            ))}
          </div>
          <div className="table-scroll hidden md:block">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4">Transfer ID</th>
                  <th className="py-2.5 px-4">Batch ID</th>
                  <th className="py-2.5 px-4">Product</th>
                  <th className="py-2.5 px-4">Sender</th>
                  <th className="py-2.5 px-4 text-right">Received Qty</th>
                  <th className="py-2.5 px-4">Date Received</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {pastIncoming.map((t) => (
                  <tr key={t.transferId}>
                    <td className="py-2.5 px-4 font-mono font-bold text-brand">{t.transferId}</td>
                    <td className="py-2.5 px-4 font-mono">{t.batchId}</td>
                    <td className="py-2.5 px-4 font-medium">{t.productName}</td>
                    <td className="py-2.5 px-4 truncate max-w-[120px]">{t.senderName}</td>
                    <td className="py-2.5 px-4 font-bold text-right">
                      {t.receivedQuantity?.toLocaleString() || t.dispatchedQuantity.toLocaleString()} {t.unit}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">
                      {t.receivedAt ? new Date(t.receivedAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge type="transfer" status={t.status} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModalOpen && selectedTransfer && (
        <div className="modal-backdrop">
          <div className="modal-panel bg-white shadow-xl max-w-md w-full p-4 sm:p-6 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Reject this shipment? ({selectedTransfer.transferId})
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              This cannot be undone. Rejected transfers will immediately restore stock back to the sender ({selectedTransfer.senderName}) and will NOT increase your inventory.
            </p>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Reason for Rejection *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Broken packaging seals, water damage during transit, or missing bags..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full p-3 border border-slate-300 rounded-xl text-base focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectModalOpen(false)}
                  className="w-full sm:w-auto min-h-[48px] px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 active:bg-slate-200 rounded-xl"
                >
                  Keep Shipment
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[48px] px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-sm rounded-xl shadow"
                >
                  Yes, Reject Shipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleQRScanSuccess}
        title="Scan QR to Receive Shipment"
        subtitle="Aim camera at the product bag QR to locate pending inbound shipment"
      />
    </div>
  );
};
