import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  Search,
  Filter,
  Truck,
  Compass,
  ArrowRight,
  TrendingDown,
  Layers,
  Building2,
  Calendar
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const InventoryPage: React.FC = () => {
  const { inventory, batches } = useData();
  const { currentUser, users } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [participantFilter, setParticipantFilter] = useState('ALL');

  const isAdmin = currentUser?.participantType === 'super_admin';

  // If admin, show all inventory items with filter; if participant, show their own
  const targetInventory = isAdmin
    ? participantFilter === 'ALL'
      ? inventory
      : inventory.filter((i) => i.participantId === participantFilter)
    : inventory.filter((i) => i.participantId === currentUser?.participantId);

  const filteredInventory = targetInventory.filter(
    (i) =>
      i.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.batchId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalAvailableStock = filteredInventory.reduce((sum, i) => sum + i.availableQuantity, 0);

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            {isAdmin ? 'System-Wide Network Inventory' : 'Participant Facility Inventory'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Batch-specific stock tracking showing available, received, and dispatched allocations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/dispatch"
            className="w-full sm:w-auto min-h-[44px] justify-center px-4 py-2 bg-brand hover:bg-brand-medium active:scale-[0.98] text-white font-bold text-sm rounded-xl shadow transition-colors flex items-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Dispatch Stock</span>
          </Link>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 min-w-0">
          <span className="text-xs font-semibold text-slate-500 block">Total Active Batches</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {filteredInventory.length}
          </span>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 min-w-0">
          <span className="text-xs font-semibold text-slate-500 block">Available Quantity on Hand</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">
            {totalAvailableStock.toLocaleString()} <span className="text-xs font-normal text-slate-500">Bags</span>
          </span>
        </div>
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 min-w-0">
          <span className="text-xs font-semibold text-slate-500 block">Active Participant Entity</span>
          <span className="text-sm font-bold text-slate-900 mt-1 block truncate">
            {currentUser?.organizationName || currentUser?.fullName}
          </span>
          <span className="text-[11px] font-mono text-slate-400">{currentUser?.participantId}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative w-full sm:w-80 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="search"
            inputMode="search"
            autoComplete="off"
            placeholder="Search by product or Batch ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-11 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>

        {isAdmin && (
          <select
            value={participantFilter}
            onChange={(e) => setParticipantFilter(e.target.value)}
            className="h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 w-full sm:w-auto sm:max-w-xs min-w-0"
          >
            <option value="ALL">All Participant Warehouses</option>
            {users.map((u) => (
              <option key={u.participantId} value={u.participantId}>
                {u.fullName} ({u.participantId}) — {u.participantType}
              </option>
            ))}
          </select>
        )}
      </div>

      {filteredInventory.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No inventory items match your filters.
        </div>
      )}

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {filteredInventory.map((item) => {
          const owner = users.find((u) => u.participantId === item.participantId);
          const batch = batches.find((b) => b.batchId === item.batchId);
          return (
            <div key={item.inventoryId} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono font-bold text-xs text-brand break-all">{item.batchId}</p>
                  <h3 className="font-bold text-base text-slate-900 break-words">{item.productName}</h3>
                  {isAdmin && (
                    <p className="text-xs text-slate-500 break-words">
                      {owner?.organizationName || owner?.fullName || item.participantId}{' '}
                      <span className="font-mono text-slate-400">({item.participantId})</span>
                    </p>
                  )}
                </div>
                {batch && <StatusBadge type="qc" status={batch.qcStatus} size="sm" />}
              </div>
              <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-100 px-3 py-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-800">Available</span>
                <span className="font-black text-lg text-emerald-700">
                  {item.availableQuantity.toLocaleString()} <span className="text-xs font-semibold">{item.unit}</span>
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div>Received: <span className="font-semibold">{item.receivedQuantity.toLocaleString()} {item.unit}</span></div>
                <div>Dispatched: <span className="font-semibold">{item.dispatchedQuantity.toLocaleString()} {item.unit}</span></div>
                <div className="col-span-2 text-slate-500">Updated: {new Date(item.lastUpdated).toLocaleDateString()}</div>
              </div>
              <div className="mt-3 flex gap-2">
                <Link
                  to={`/trace/${encodeURIComponent(item.batchId)}`}
                  className="flex-1 min-h-[44px] flex items-center justify-center bg-slate-100 active:bg-slate-300 text-slate-800 rounded-xl font-bold text-sm"
                >
                  Trace
                </Link>
                {item.availableQuantity > 0 && (
                  <Link
                    to="/dispatch"
                    className="flex-1 min-h-[44px] flex items-center justify-center bg-brand-mint text-brand-dark active:bg-emerald-300 rounded-xl font-bold text-sm"
                  >
                    Dispatch
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="table-scroll">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Batch ID</th>
                <th className="py-3 px-4">Product Name</th>
                {isAdmin && <th className="py-3 px-4">Participant Warehouse</th>}
                <th className="py-3 px-4 text-right">Available Stock</th>
                <th className="py-3 px-4 text-right">Total Received</th>
                <th className="py-3 px-4 text-right">Total Dispatched</th>
                <th className="py-3 px-4">Last Updated</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredInventory.map((item) => {
                const batch = batches.find((b) => b.batchId === item.batchId);
                const owner = users.find((u) => u.participantId === item.participantId);

                return (
                  <tr key={item.inventoryId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-brand">{item.batchId}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{item.productName}</td>
                    {isAdmin && (
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-800">
                          {owner?.organizationName || owner?.fullName || item.participantId}
                        </span>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {item.participantId}
                        </span>
                      </td>
                    )}
                    <td className="py-3 px-4 text-right font-black text-sm text-emerald-700">
                      {item.availableQuantity.toLocaleString()} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-600">
                      {item.receivedQuantity.toLocaleString()} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-600">
                      {item.dispatchedQuantity.toLocaleString()} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                      {new Date(item.lastUpdated).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Link
                          to={`/trace/${encodeURIComponent(item.batchId)}`}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px]"
                        >
                          Trace
                        </Link>
                        {item.availableQuantity > 0 && (
                          <Link
                            to="/dispatch"
                            className="px-2.5 py-1 bg-brand-mint text-brand-dark hover:bg-emerald-200 rounded-lg font-bold text-[11px]"
                          >
                            Dispatch
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
