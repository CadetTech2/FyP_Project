import React from 'react';
import { Link } from 'react-router-dom';
import {
  Factory,
  Package,
  Layers,
  FileCheck2,
  QrCode,
  Truck,
  Boxes,
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const ManufacturerDashboard: React.FC = () => {
  const { batches, products, transfers, inventory } = useData();
  const { currentUser } = useAuth();

  const mfgBatches = batches.filter(
    (b) => !currentUser || b.manufacturerId === currentUser.participantId || currentUser.participantType === 'super_admin'
  );

  const qcPassedCount = mfgBatches.filter((b) => b.qcStatus === 'PASSED').length;
  const qcPendingCount = mfgBatches.filter((b) => b.qcStatus === 'PENDING').length;
  const qcFailedCount = mfgBatches.filter((b) => b.qcStatus === 'FAILED').length;

  const totalInPlantStock = inventory
    .filter((inv) => inv.participantId === (currentUser?.participantId || 'PART-MAN-001'))
    .reduce((sum, item) => sum + item.availableQuantity, 0);

  const totalDispatchedStock = inventory
    .filter((inv) => inv.participantId === (currentUser?.participantId || 'PART-MAN-001'))
    .reduce((sum, item) => sum + item.dispatchedQuantity, 0);

  const mfgTransfers = transfers.filter(
    (t) => t.senderId === (currentUser?.participantId || 'PART-MAN-001')
  );

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            VAN Manufacturing Control Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Production line management, batch serialization, quality control certification, and outbound distribution
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <Link
            to="/manufacturer/batches"
            className="touch-btn w-full sm:w-auto bg-brand text-white font-bold text-sm hover:bg-brand-medium active:bg-brand-dark shadow"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Production Batch</span>
          </Link>
          <Link
            to="/dispatch"
            className="touch-btn w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-sm shadow"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Dispatch Stock</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Registered Products</span>
            <Package className="w-4 h-4 text-brand" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{products.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Active formulas</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Batches</span>
            <Layers className="w-4 h-4 text-brand" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{mfgBatches.length}</div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            {qcPassedCount} QC Certified
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Plant Available Stock</span>
            <Boxes className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">
            {totalInPlantStock.toLocaleString()} <span className="text-xs font-normal text-slate-500">Bags</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Ready for dispatch</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">QC Pending / Quarantined</span>
            <FileCheck2 className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{qcPendingCount}</div>
          <Link to="/manufacturer/qc" className="text-[11px] text-amber-700 font-semibold hover:underline mt-1 block">
            {qcFailedCount > 0 ? `${qcFailedCount} Quarantined • Review Lab Queue →` : 'Review Lab Queue →'}
          </Link>
        </div>
      </div>

      {/* Quick Operations Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link
          to="/manufacturer/batches"
          className="p-4 min-h-[64px] bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-200 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-10 h-10 shrink-0 rounded-xl bg-brand/10 text-brand flex items-center justify-center font-bold">
            <Plus className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-xs text-slate-900 group-hover:text-brand">New Production Batch</h4>
            <p className="text-[11px] text-slate-500">Register production run & weight</p>
          </div>
        </Link>

        <Link
          to="/manufacturer/qc"
          className="p-4 min-h-[64px] bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-200 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-xs text-slate-900 group-hover:text-emerald-700">QC Certification</h4>
            <p className="text-[11px] text-slate-500">Record assays & approve dispatch</p>
          </div>
        </Link>

        <Link
          to="/manufacturer/qr-labels"
          className="p-4 min-h-[64px] bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-200 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
            <QrCode className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-xs text-slate-900 group-hover:text-blue-700">QR Code Generator</h4>
            <p className="text-[11px] text-slate-500">Generate & print bag labels</p>
          </div>
        </Link>

        <Link
          to="/dispatch"
          className="p-4 min-h-[64px] bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-200 rounded-2xl transition-all shadow-sm flex items-center gap-3 group"
        >
          <div className="w-10 h-10 shrink-0 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-xs text-slate-900 group-hover:text-amber-700">Dispatch Stock</h4>
            <p className="text-[11px] text-slate-500">Send verified batch to distributor</p>
          </div>
        </Link>
      </div>

      {/* Production Batches List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Plant Production Batches</h3>
            <p className="text-xs text-slate-500">Inventory and traceability status of serialized fertilizer batches</p>
          </div>
          <Link
            to="/manufacturer/batches"
            className="text-sm sm:text-xs font-bold text-brand hover:underline flex items-center gap-1 min-h-[44px] sm:min-h-0"
          >
            <span>Manage Batches</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="table-scroll hidden md:block">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Batch ID</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Production Date</th>
                <th className="py-3 px-4">Available / Produced</th>
                <th className="py-3 px-4">QC Verification</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {mfgBatches.map((b) => (
                <tr key={b.batchId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-brand">{b.batchId}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {b.productName}
                    <span className="block text-[10px] text-slate-400 font-mono">{b.productCode}</span>
                  </td>
                  <td className="py-3 px-4">{b.productionDate}</td>
                  <td className="py-3 px-4 font-bold">
                    <span className="text-emerald-700">{b.currentQuantity.toLocaleString()}</span> /{' '}
                    <span className="text-slate-500">{b.initialQuantity.toLocaleString()} {b.unit}</span>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge type="qc" status={b.qcStatus} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        to={`/trace/${encodeURIComponent(b.batchId)}`}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px]"
                      >
                        Trace
                      </Link>
                      <Link
                        to={`/manufacturer/qr-labels?batchId=${encodeURIComponent(b.batchId)}`}
                        className="px-2.5 py-1 bg-brand-mint text-brand-dark hover:bg-emerald-200 rounded-lg font-bold text-[11px] flex items-center gap-1"
                      >
                        <QrCode className="w-3 h-3" />
                        <span>QR</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {mfgBatches.map((b) => (
            <div key={b.batchId} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono font-bold text-brand text-sm break-all">{b.batchId}</p>
                  <p className="font-semibold text-slate-900 text-sm break-words">{b.productName}</p>
                </div>
                <StatusBadge type="qc" status={b.qcStatus} size="sm" />
              </div>
              <p className="text-xs text-slate-600">
                Available: <span className="font-bold text-emerald-700">{b.currentQuantity.toLocaleString()}</span> /{' '}
                {b.initialQuantity.toLocaleString()} {b.unit}
              </p>
              <details className="text-xs text-slate-600">
                <summary className="cursor-pointer min-h-[32px] flex items-center font-semibold text-slate-500">More details</summary>
                <p className="mt-1">Product code: <span className="font-mono">{b.productCode}</span></p>
                <p>Production date: {b.productionDate}</p>
              </details>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={`/trace/${encodeURIComponent(b.batchId)}`}
                  className="touch-btn bg-slate-100 hover:bg-slate-200 active:bg-slate-200 text-slate-800 text-sm"
                >
                  Trace
                </Link>
                <Link
                  to={`/manufacturer/qr-labels?batchId=${encodeURIComponent(b.batchId)}`}
                  className="touch-btn bg-brand-mint text-brand-dark hover:bg-emerald-200 active:bg-emerald-200 text-sm"
                >
                  <QrCode className="w-4 h-4" />
                  <span>QR</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
        {mfgBatches.length === 0 && (
          <div className="p-8 text-center text-sm text-slate-500">No production batches yet.</div>
        )}
      </div>
    </div>
  );
};
