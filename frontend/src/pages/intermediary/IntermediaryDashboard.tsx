import React from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  Truck,
  Boxes,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Building2,
  Store,
  ArrowRight,
  Package,
  Layers,
  Sparkles
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const IntermediaryDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { getParticipantInventory, transfers, batches } = useData();

  if (!currentUser) return null;

  const myInventory = getParticipantInventory(currentUser.participantId);
  const totalStock = myInventory.reduce((sum, item) => sum + item.availableQuantity, 0);

  const incomingPending = transfers.filter(
    (t) => t.receiverId === currentUser.participantId && t.status === 'DISPATCHED'
  );
  const outgoingTransfers = transfers.filter((t) => t.senderId === currentUser.participantId);
  const completedReceipts = transfers.filter(
    (t) => t.receiverId === currentUser.participantId && t.status === 'RECEIVED'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {currentUser.organizationName || currentUser.fullName}
            </h1>
            <span className="px-2 py-0.5 rounded bg-brand-mint text-brand-dark text-[10px] font-extrabold uppercase">
              {currentUser.participantType.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Facility Depot Operations • Participant ID: <span className="font-mono font-bold text-slate-700">{currentUser.participantId}</span> • {currentUser.city}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/receive"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan QR to Receive</span>
          </Link>
          <Link
            to="/dispatch"
            className="px-4 py-2 bg-brand hover:bg-brand-medium text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
          >
            <Truck className="w-4 h-4" />
            <span>Dispatch Stock</span>
          </Link>
        </div>
      </div>

      {/* Prominent Pending Inbound Shipment Callout Banner */}
      {incomingPending.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Truck className="w-7 h-7 text-brand-mint" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-brand-mint">
                Shipment Arrival Waiting
              </span>
              <h3 className="text-lg font-black mt-1">
                {incomingPending.length} Inbound Shipment(s) In Transit
              </h3>
              <p className="text-xs text-brand-mint/90">
                Next delivery: {incomingPending[0].dispatchedQuantity.toLocaleString()} {incomingPending[0].unit} of {incomingPending[0].productName} from {incomingPending[0].senderName}
              </p>
            </div>
          </div>
          <Link
            to="/receive"
            className="px-6 py-3 bg-white text-emerald-900 font-extrabold text-xs rounded-xl shadow hover:bg-brand-mint transition-all whitespace-nowrap self-start sm:self-auto flex items-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan QR & Confirm Receipt</span>
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Available Inventory</span>
            <Boxes className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {totalStock.toLocaleString()} <span className="text-xs font-normal text-slate-500">Bags</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">{myInventory.length} distinct batches</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Incoming Shipments</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{incomingPending.length}</div>
          <Link to="/receive" className="text-[11px] text-amber-700 font-semibold hover:underline mt-1 block">
            Scan & Receive →
          </Link>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Outgoing Dispatches</span>
            <Truck className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-black text-slate-900">{outgoingTransfers.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Transferred downstream</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Verified Receipts</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{completedReceipts.length}</div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Confirmed on ledger</p>
        </div>
      </div>

      {/* Warehouse Stock on Hand Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Current Warehouse Stock</h3>
            <p className="text-xs text-slate-500">Physical fertilizer stock currently held at your facility</p>
          </div>
          <Link
            to="/inventory"
            className="text-xs font-bold text-brand hover:underline flex items-center gap-1"
          >
            <span>Full Inventory View</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {myInventory.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Boxes className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h4 className="font-bold text-sm text-slate-700">No Available Inventory</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              You haven't received any shipments yet. Click "Scan QR to Receive" when a shipment arrives.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Batch ID</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4 text-right">Available Bags</th>
                  <th className="py-3 px-4 text-right">Total Received</th>
                  <th className="py-3 px-4 text-right">Total Dispatched</th>
                  <th className="py-3 px-4 text-center">Next Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {myInventory.map((item) => (
                  <tr key={item.inventoryId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-brand">{item.batchId}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{item.productName}</td>
                    <td className="py-3 px-4 text-right font-black text-emerald-700 text-sm">
                      {item.availableQuantity.toLocaleString()} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-500 font-medium">
                      {item.receivedQuantity.toLocaleString()} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-500 font-medium">
                      {item.dispatchedQuantity.toLocaleString()} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          to={`/trace/${encodeURIComponent(item.batchId)}`}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px]"
                        >
                          Trace
                        </Link>
                        <Link
                          to="/dispatch"
                          className="px-2.5 py-1 bg-brand-mint text-brand-dark hover:bg-emerald-200 rounded-lg font-bold text-[11px]"
                        >
                          Dispatch
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Outgoing Shipments History Table */}
      {outgoingTransfers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider">
              Recent Outgoing Transfers Sent by You
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4">Transfer ID</th>
                  <th className="py-2.5 px-4">Batch ID</th>
                  <th className="py-2.5 px-4">Recipient</th>
                  <th className="py-2.5 px-4 text-right">Quantity</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {outgoingTransfers.slice(0, 5).map((t) => (
                  <tr key={t.transferId}>
                    <td className="py-2.5 px-4 font-mono font-bold text-brand">{t.transferId}</td>
                    <td className="py-2.5 px-4 font-mono">{t.batchId}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{t.receiverName}</td>
                    <td className="py-2.5 px-4 font-bold text-right">
                      {t.dispatchedQuantity.toLocaleString()} {t.unit}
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
    </div>
  );
};
