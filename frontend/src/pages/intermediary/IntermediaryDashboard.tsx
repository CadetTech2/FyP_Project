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
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
              {currentUser.organizationName || currentUser.fullName}
            </h1>
            <span className="px-2 py-0.5 rounded bg-brand-mint text-brand-dark text-[10px] font-extrabold uppercase shrink-0">
              {currentUser.participantType.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 break-words">
            Facility Depot Operations • Participant ID: <span className="font-mono font-bold text-slate-700">{currentUser.participantId}</span> • {currentUser.city}
          </p>
        </div>
        <div className="flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <Link
            to="/receive"
            className="touch-btn px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
          >
            <QrCode className="w-4 h-4 shrink-0" />
            <span>Scan QR to Receive</span>
          </Link>
          <Link
            to="/dispatch"
            className="touch-btn px-4 py-2.5 bg-brand hover:bg-brand-medium active:bg-brand-dark text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span>Dispatch Stock</span>
          </Link>
        </div>
      </div>

      {/* Prominent Pending Inbound Shipment Callout Banner */}
      {incomingPending.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-4 sm:p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in slide-in-from-top-2">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 sm:w-7 sm:h-7 text-brand-mint" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-brand-mint inline-block">
                Shipment Arrival Waiting
              </span>
              <h3 className="text-base sm:text-lg font-black mt-1 break-words">
                {incomingPending.length} Inbound Shipment(s) In Transit
              </h3>
              <p className="text-xs text-brand-mint/90 break-words">
                Next delivery: {incomingPending[0].dispatchedQuantity.toLocaleString()} {incomingPending[0].unit} of {incomingPending[0].productName} from {incomingPending[0].senderName}
              </p>
            </div>
          </div>
          <Link
            to="/receive"
            className="touch-btn px-5 py-2.5 bg-white text-emerald-900 font-extrabold text-xs rounded-xl shadow hover:bg-brand-mint active:scale-[0.98] transition-all whitespace-nowrap self-stretch sm:self-auto flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4 shrink-0" />
            <span>Scan QR & Confirm Receipt</span>
          </Link>
        </div>
      )}

      {/* KPI Cards: 1 col on mobile, 2 col on sm, 4 col on lg */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Available Inventory</span>
            <Boxes className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {totalStock.toLocaleString()} <span className="text-xs font-normal text-slate-500">Bags</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">{myInventory.length} distinct batches</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Incoming Shipments</span>
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-600">{incomingPending.length}</div>
          <Link to="/receive" className="text-[11px] text-amber-700 font-semibold hover:underline mt-1 block">
            Scan & Receive →
          </Link>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Outgoing Dispatches</span>
            <Truck className="w-4 h-4 text-brand shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{outgoingTransfers.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Transferred downstream</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Verified Receipts</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{completedReceipts.length}</div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Confirmed on ledger</p>
        </div>
      </div>

      {/* Warehouse Stock on Hand */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Current Warehouse Stock</h3>
            <p className="text-xs text-slate-500">Physical fertilizer stock currently held at your facility</p>
          </div>
          <Link
            to="/inventory"
            className="text-xs font-bold text-brand hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Full Inventory View</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {myInventory.length === 0 ? (
          <div className="p-8 sm:p-12 text-center text-slate-400">
            <Boxes className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto mb-2" />
            <h4 className="font-bold text-sm text-slate-700">No Available Inventory</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              You haven't received any shipments yet. Click "Scan QR to Receive" when a shipment arrives.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List (< md) */}
            <div className="block md:hidden divide-y divide-slate-100">
              {myInventory.map((item) => (
                <div key={item.inventoryId} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-bold text-brand block truncate">
                        {item.batchId}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 mt-0.5">
                        {item.productName}
                      </h4>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-base font-black text-emerald-700">
                        {item.availableQuantity.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium uppercase">
                        Available {item.unit}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Total Received:</span>
                      <span className="font-semibold text-slate-700">{item.receivedQuantity.toLocaleString()} {item.unit}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Total Dispatched:</span>
                      <span className="font-semibold text-slate-700">{item.dispatchedQuantity.toLocaleString()} {item.unit}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      to={`/trace/${encodeURIComponent(item.batchId)}`}
                      className="touch-btn flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs text-center justify-center"
                    >
                      Trace
                    </Link>
                    <Link
                      to="/dispatch"
                      className="touch-btn flex-1 py-2 bg-brand-mint text-brand-dark hover:bg-emerald-200 rounded-xl font-bold text-xs text-center justify-center"
                    >
                      Dispatch
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block table-scroll">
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
          </>
        )}
      </div>

      {/* Outgoing Shipments History */}
      {outgoingTransfers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider">
              Recent Outgoing Transfers Sent by You
            </h3>
          </div>

          {/* Mobile Card List (< md) */}
          <div className="block md:hidden divide-y divide-slate-100">
            {outgoingTransfers.slice(0, 5).map((t) => (
              <div key={t.transferId} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-brand block truncate">
                      {t.transferId}
                    </span>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      Batch: {t.batchId}
                    </p>
                  </div>
                  <StatusBadge type="transfer" status={t.status} size="sm" />
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-600 font-medium truncate max-w-[60%]">
                    To: <span className="font-semibold text-slate-900">{t.receiverName}</span>
                  </span>
                  <span className="font-bold text-slate-900 shrink-0">
                    {t.dispatchedQuantity.toLocaleString()} {t.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block table-scroll">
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
