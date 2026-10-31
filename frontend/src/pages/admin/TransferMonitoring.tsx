import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Search,
  Filter,
  Truck,
  Calendar,
  ExternalLink,
  CheckCircle2,
  Clock,
  XCircle
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const TransferMonitoring: React.FC = () => {
  const { transfers } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredTransfers = transfers.filter((t) => {
    const matchesSearch =
      t.transferId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.senderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.receiverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.shipmentVehicleNo && t.shipmentVehicleNo.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Supply Chain Transfer Monitoring
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time audit log of all stock movements, dispatches, in-transit shipments, and receipts
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search transfer ID, batch, sender, vehicle..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 w-full sm:w-auto"
        >
          <option value="ALL">All Transfer Statuses</option>
          <option value="DISPATCHED">In Transit / Dispatched</option>
          <option value="RECEIVED">Received & Confirmed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Transfer Ref</th>
                <th className="py-3 px-4">Batch ID</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Sender Participant</th>
                <th className="py-3 px-4">Designated Recipient</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4">Transit Logistics</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredTransfers.map((t) => (
                <tr key={t.transferId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-brand">{t.transferId}</td>
                  <td className="py-3 px-4 font-mono text-slate-900 font-medium">{t.batchId}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{t.productName}</td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-800 truncate max-w-[130px]">{t.senderName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{t.senderId}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-800 truncate max-w-[130px]">{t.receiverName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{t.receiverId}</p>
                  </td>
                  <td className="py-3 px-4 font-extrabold text-right text-slate-900">
                    {t.dispatchedQuantity.toLocaleString()} {t.unit}
                  </td>
                  <td className="py-3 px-4 text-[11px]">
                    {t.shipmentVehicleNo ? (
                      <div>
                        <span className="font-medium text-slate-800 flex items-center gap-1">
                          <Truck className="w-3 h-3 text-slate-400" />
                          {t.shipmentVehicleNo}
                        </span>
                        {t.driverName && <span className="text-slate-500">{t.driverName}</span>}
                      </div>
                    ) : (
                      <span className="text-slate-400">Standard transit</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge type="transfer" status={t.status} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Link
                      to={`/trace/${encodeURIComponent(t.batchId)}`}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-brand-mint text-slate-800 hover:text-brand-dark rounded-lg font-bold text-[11px] transition-colors inline-flex items-center gap-1"
                    >
                      <span>Trace</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
