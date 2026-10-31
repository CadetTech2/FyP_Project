import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Truck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Boxes,
  Layers,
  Building2,
  User,
  ShieldAlert,
  Calendar,
  FileText
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const DispatchStockPage: React.FC = () => {
  const {
    inventory,
    batches,
    dispatchStock,
    isTransferAllowed,
    getParticipantInventory
  } = useData();
  const { currentUser, users } = useAuth();
  const navigate = useNavigate();

  // Active participant inventory
  const myInventory = currentUser ? getParticipantInventory(currentUser.participantId) : [];

  // Form State
  const [selectedBatchId, setSelectedBatchId] = useState<string>(myInventory[0]?.batchId || '');
  const [receiverId, setReceiverId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(0);
  const [vehicleNo, setVehicleNo] = useState('MWA-8841 (Standard Freight Carrier)');
  const [driverName, setDriverName] = useState('Abdul Ghafoor');
  const [driverPhone, setDriverPhone] = useState('+92 301 2345678');
  const [notes, setNotes] = useState('Dispatched with intact tamper-evident Vanguard seal tags.');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{ transferId: string; batchId: string } | null>(null);

  // Active selected inventory item & batch
  const selectedInvItem = myInventory.find((i) => i.batchId === selectedBatchId) || myInventory[0];
  const activeBatch = selectedInvItem ? batches.find((b) => b.batchId === selectedInvItem.batchId) : null;
  const availableStock = selectedInvItem ? selectedInvItem.availableQuantity : 0;

  // Filter eligible recipients based on dynamic supply chain rules
  const eligibleReceivers = users.filter((u) => {
    if (!currentUser) return false;
    if (u.participantId === currentUser.participantId) return false; // cannot send to self
    if (u.accountStatus !== 'verified') return false; // must be verified

    // Dynamic rule check: is sender's type allowed to send to receiver's type?
    return isTransferAllowed(currentUser.participantType, u.participantType);
  });

  const handleDispatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!currentUser) {
      setErrorMsg('You must be logged in to dispatch stock.');
      return;
    }

    if (!selectedBatchId) {
      setErrorMsg('Please select a product batch to dispatch.');
      return;
    }

    const receiver = users.find((u) => u.participantId === receiverId);
    if (!receiver) {
      setErrorMsg('Please select a verified recipient from the approved supply chain directory.');
      return;
    }

    if (quantity <= 0 || quantity > availableStock) {
      setErrorMsg(`Invalid quantity. You can dispatch between 1 and ${availableStock} units.`);
      return;
    }

    const result = await dispatchStock({
      batchId: selectedBatchId,
      sender: currentUser,
      receiver,
      quantity,
      vehicleNo,
      driverName,
      driverPhone,
      notes,
    });

    if (result.success && result.transferId) {
      setSuccessResult({
        transferId: result.transferId,
        batchId: selectedBatchId,
      });
    } else {
      setErrorMsg(result.message || 'Dispatch failed.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Dispatch Stock & Shipments
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Initiate outbound product transfer to an authorized, verified downstream supply chain participant
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/inventory"
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>My Inventory ({myInventory.length} batches)</span>
          </Link>
        </div>
      </div>

      {/* Success View */}
      {successResult ? (
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-200 p-8 text-center animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-1">
            Stock Successfully Dispatched!
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
            The transfer transaction has been created in transit. The recipient must scan the batch QR code to accept the shipment and confirm receipt.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 max-w-md mx-auto mb-6 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Transfer ID:</span>
              <span className="font-mono font-bold text-brand">{successResult.transferId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Batch ID:</span>
              <span className="font-mono font-bold text-slate-800">{successResult.batchId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Quantity Dispatched:</span>
              <span className="font-bold text-slate-900">{quantity.toLocaleString()} Bags</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status:</span>
              <StatusBadge type="transfer" status="DISPATCHED" size="sm" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/trace/${encodeURIComponent(successResult.batchId)}`}
              className="px-5 py-2.5 bg-brand hover:bg-brand-medium text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
            >
              <span>View Batch Journey</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              onClick={() => {
                setSuccessResult(null);
                setQuantity(0);
              }}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors"
            >
              Dispatch Another Batch
            </button>
          </div>
        </div>
      ) : (
        /* Dispatch Form */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header Warning or Notice */}
          <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-medium/50 flex items-center justify-center text-brand-mint">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Outbound Dispatch Form</h3>
                <p className="text-[11px] text-slate-300">
                  Transfers are governed by active dynamic supply-chain configuration rules
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase">Sender Identity</span>
              <span className="font-bold text-xs text-brand-mint">
                {currentUser?.fullName} ({currentUser?.participantId})
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="m-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Dispatch Validation Blocked:</p>
                <p className="mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* If Sender has zero inventory */}
          {myInventory.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Boxes className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-1">
                No Stock Available in Your Inventory
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
                You currently do not have any received batches in your active inventory to dispatch. You must receive stock first via QR scan.
              </p>
              <Link
                to="/receive"
                className="px-5 py-2.5 bg-brand hover:bg-brand-medium text-white font-bold text-xs rounded-xl shadow transition-colors inline-flex items-center gap-2"
              >
                <span>Go to Receive Shipments</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleDispatchSubmit} className="p-6 sm:p-8 space-y-6">
              {/* Step 1: Select Batch */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  1. Select Product Batch from Available Inventory *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {myInventory.map((item) => {
                    const batch = batches.find((b) => b.batchId === item.batchId);
                    const isSelected = selectedBatchId === item.batchId;

                    return (
                      <div
                        key={item.inventoryId}
                        onClick={() => {
                          setSelectedBatchId(item.batchId);
                          setQuantity(Math.min(quantity || 500, item.availableQuantity));
                        }}
                        className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? 'border-brand bg-brand-mint/20 ring-2 ring-brand'
                            : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono font-bold text-xs text-brand">
                            {item.batchId}
                          </span>
                          {batch && <StatusBadge type="qc" status={batch.qcStatus} size="sm" />}
                        </div>
                        <h4 className="font-bold text-xs text-slate-900">{item.productName}</h4>
                        <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                          <span className="text-slate-500">Available:</span>
                          <span className="font-black text-emerald-700">
                            {item.availableQuantity.toLocaleString()} {item.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* QC Status Check Alert */}
              {activeBatch && activeBatch.qcStatus !== 'PASSED' && (
                <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs flex items-center gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0" />
                  <div>
                    <span className="font-bold uppercase">Dispatch Prohibited:</span> Batch QC status is{' '}
                    <span className="font-extrabold">{activeBatch.qcStatus}</span>. Under Vanguard regulatory policy, only batches certified as QC PASSED can be released.
                  </div>
                </div>
              )}

              {/* Step 2: Select Recipient */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  2. Select Authorized Recipient Participant *
                </label>
                {eligibleReceivers.length === 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
                    <p className="font-bold">No eligible recipient categories found.</p>
                    <p className="mt-1">
                      Your tier role is <span className="font-bold capitalize">{currentUser?.participantType.replace('_', ' ')}</span>. Under current supply chain configuration rules, there are no downstream participants configured. An administrator can enable routes in Supply Chain Configuration.
                    </p>
                  </div>
                ) : (
                  <select
                    required
                    value={receiverId}
                    onChange={(e) => setReceiverId(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-brand"
                  >
                    <option value="">-- Choose verified downstream participant --</option>
                    {eligibleReceivers.map((rec) => (
                      <option key={rec.participantId} value={rec.participantId}>
                        {rec.organizationName || rec.fullName} ({rec.participantId}) — {rec.participantType.replace('_', ' ').toUpperCase()} ({rec.city})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Step 3: Quantity */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    3. Dispatch Quantity (Bags / Units) *
                  </label>
                  <span className="text-xs text-slate-500">
                    Max Available:{' '}
                    <span className="font-bold text-emerald-700">{availableStock.toLocaleString()}</span>
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min={1}
                    max={availableStock}
                    value={quantity || ''}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    placeholder={`Enter quantity (1 - ${availableStock})...`}
                    className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-brand"
                  />
                  <div className="absolute right-3 top-3 text-xs font-bold text-slate-400">
                    {selectedInvItem?.unit || 'Bags'}
                  </div>
                </div>
              </div>

              {/* Step 4: Shipment Logistics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Vehicle / Carrier No.
                  </label>
                  <input
                    type="text"
                    value={vehicleNo}
                    onChange={(e) => setVehicleNo(e.target.value)}
                    placeholder="e.g. MWA-4592"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Driver Name
                  </label>
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    placeholder="e.g. Aslam Khan"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Driver Mobile
                  </label>
                  <input
                    type="text"
                    value={driverPhone}
                    onChange={(e) => setDriverPhone(e.target.value)}
                    placeholder="+92 301 5554321"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Shipment Notes & Waybill Instructions
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to="/inventory"
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={
                    !selectedBatchId ||
                    !receiverId ||
                    quantity <= 0 ||
                    quantity > availableStock ||
                    Boolean(activeBatch && activeBatch.qcStatus !== 'PASSED')
                  }
                  className="px-6 py-3 bg-brand hover:bg-brand-medium text-white font-extrabold text-xs rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Truck className="w-4 h-4" />
                  <span>Generate Transfer & Confirm Dispatch</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
