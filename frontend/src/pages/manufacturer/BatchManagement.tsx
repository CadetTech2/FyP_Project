import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Compass,
  FileCheck2,
  Calendar,
  Building,
  Printer
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { QCStatus } from '../../types';
import { QRLabelPrint } from '../../components/common/QRLabelPrint';

export const BatchManagement: React.FC = () => {
  const { batches, products, createBatch } = useData();
  const { currentUser } = useAuth();

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [printBatchModal, setPrintBatchModal] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [qcFilter, setQcFilter] = useState('ALL');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.productId || '');
  const [batchId, setBatchId] = useState('');
  const [productionDate, setProductionDate] = useState('2026-10-31');
  const [expiryDate, setExpiryDate] = useState('2028-10-30');
  const [quantity, setQuantity] = useState(5000);
  const [unit, setUnit] = useState('Bags');
  const [location, setLocation] = useState('Mianwali Complex Plant #1 (Line-A)');
  const [qcStatus, setQcStatus] = useState<QCStatus>('PASSED');
  const [qcRemarks, setQcRemarks] = useState('Assay 46.1%, biuret 0.8%, moisture 0.25%. Standard ISO quality compliant.');
  const [qcTestedBy, setQcTestedBy] = useState('Dr. Tariq Mahmood (Lead QC Specialist)');

  // Auto-generate Batch ID based on product selection
  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p.productId === prodId);
    if (prod) {
      const year = new Date().getFullYear();
      const seq = String(batches.length + 1).padStart(3, '0');
      setBatchId(`VAN-${prod.productCode.replace('VAN-', '')}-${year}-${seq}`);
    }
  };

  const handleOpenCreateModal = () => {
    const prod = products.find((p) => p.productId === selectedProductId) || products[0];
    const year = new Date().getFullYear();
    const seq = String(batches.length + 1).padStart(3, '0');
    setBatchId(`VAN-${(prod?.productCode || 'UREA').replace('VAN-', '')}-${year}-${seq}`);
    setErrorMsg(null);
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const product = products.find((p) => p.productId === selectedProductId);
    if (!product) {
      setErrorMsg('Please select a valid fertilizer product.');
      return;
    }

    const result = createBatch({
      batchId: batchId.trim().toUpperCase(),
      productId: product.productId,
      productName: product.productName,
      productCode: product.productCode,
      manufacturerId: currentUser?.participantId || 'PART-MAN-001',
      manufacturerName: currentUser?.organizationName || 'Vanguard Fertilizer Manufacturing Complex',
      manufacturingLocation: location,
      productionDate,
      expiryDate,
      initialQuantity: Number(quantity),
      unit,
      qcStatus,
      qcReportRemarks: qcRemarks,
      qcTestedBy: qcStatus === 'PASSED' ? qcTestedBy : undefined,
      qcTestDate: qcStatus === 'PASSED' ? new Date().toISOString() : undefined,
    });

    if (result.success) {
      setSuccessMsg(`Batch ${result.batchId} created successfully with unique QR code!`);
      setCreateModalOpen(false);
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      setErrorMsg(result.message || 'Failed to create batch.');
    }
  };

  const filteredBatches = batches.filter((b) => {
    const matchesSearch =
      b.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.productCode.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesQc = qcFilter === 'ALL' || b.qcStatus === qcFilter;
    return matchesSearch && matchesQc;
  });

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            Batch Serialization & Production Control
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Generate unique Batch IDs, register physical manufacturing output, and issue verifiable batch QR labels
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleOpenCreateModal}
            className="touch-btn w-full sm:w-auto bg-brand hover:bg-brand-medium active:bg-brand-dark text-white font-bold text-sm shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Batch</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 sm:p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-start gap-2 break-words" role="status">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative w-full sm:w-80 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="search"
            autoComplete="off"
            placeholder="Search by Batch ID or product name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>

        <select
          value={qcFilter}
          onChange={(e) => setQcFilter(e.target.value)}
          className="px-3 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 w-full sm:w-auto"
        >
          <option value="ALL">All QC Statuses</option>
          <option value="PASSED">QC Passed (Dispatch Eligible)</option>
          <option value="PENDING">QC Pending</option>
          <option value="FAILED">QC Failed (Quarantined)</option>
        </select>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="table-scroll hidden md:block">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Batch ID</th>
                <th className="py-3 px-4">Product Details</th>
                <th className="py-3 px-4">Production & Expiry</th>
                <th className="py-3 px-4 text-right">Available / Initial</th>
                <th className="py-3 px-4">QC Status</th>
                <th className="py-3 px-4 text-center">Label & Trace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredBatches.map((b) => (
                <tr key={b.batchId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-brand">{b.batchId}</td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{b.productName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{b.productCode}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-800">Mfg: {b.productionDate}</p>
                    <p className="text-[11px] text-slate-400">Exp: {b.expiryDate}</p>
                  </td>
                  <td className="py-3 px-4 font-extrabold text-right">
                    <span className="text-emerald-700">{b.currentQuantity.toLocaleString()}</span> /{' '}
                    <span className="text-slate-500 font-medium">{b.initialQuantity.toLocaleString()} {b.unit}</span>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge type="qc" status={b.qcStatus} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => setPrintBatchModal(b)}
                        className="px-2.5 py-1 bg-brand-mint text-brand-dark hover:bg-emerald-200 rounded-lg font-bold text-[11px] flex items-center gap-1 shadow-sm"
                        title="Print Batch QR Label"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>QR Label</span>
                      </button>
                      <Link
                        to={`/trace/${encodeURIComponent(b.batchId)}`}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] flex items-center gap-1"
                      >
                        <Compass className="w-3.5 h-3.5 text-slate-500" />
                        <span>Trace</span>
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
          {filteredBatches.map((b) => (
            <div key={b.batchId} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono font-bold text-brand text-sm break-all">{b.batchId}</p>
                  <p className="font-bold text-slate-900 text-sm break-words">{b.productName}</p>
                </div>
                <StatusBadge type="qc" status={b.qcStatus} size="sm" />
              </div>
              <p className="text-xs text-slate-600">
                Available: <span className="font-extrabold text-emerald-700">{b.currentQuantity.toLocaleString()}</span> /{' '}
                {b.initialQuantity.toLocaleString()} {b.unit}
              </p>
              <details className="text-xs text-slate-600">
                <summary className="cursor-pointer min-h-[32px] flex items-center font-semibold text-slate-500">More details</summary>
                <p className="mt-1">Product code: <span className="font-mono">{b.productCode}</span></p>
                <p>Mfg: {b.productionDate}</p>
                <p>Exp: {b.expiryDate}</p>
              </details>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPrintBatchModal(b)}
                  className="touch-btn bg-brand-mint text-brand-dark hover:bg-emerald-200 active:bg-emerald-200 text-sm"
                >
                  <QrCode className="w-4 h-4" />
                  <span>QR Label</span>
                </button>
                <Link
                  to={`/trace/${encodeURIComponent(b.batchId)}`}
                  className="touch-btn bg-slate-100 hover:bg-slate-200 active:bg-slate-200 text-slate-800 text-sm"
                >
                  <Compass className="w-4 h-4 text-slate-500" />
                  <span>Trace</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
        {filteredBatches.length === 0 && (
          <div className="p-8 text-center text-sm text-slate-500">No batches match your filters.</div>
        )}
      </div>

      {/* Create Batch Modal */}
      {createModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel p-4 sm:p-6">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 break-words">Create New Production Batch</h3>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                aria-label="Close"
                className="touch-btn !px-0 w-11 shrink-0 text-slate-500 hover:bg-slate-100 active:bg-slate-200 text-lg"
              >
                ✕
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mb-4">
              Enter production parameters. Each batch receives an automatically serialized Batch ID and unique QR code.
            </p>

            {errorMsg && (
              <div role="alert" className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm rounded-xl flex items-start gap-2 break-words">
                <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form autoComplete="off" onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="flex items-center gap-2 pt-1">
                <span className="w-6 h-6 shrink-0 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">1</span>
                <h4 className="text-sm font-bold text-slate-900">Product</h4>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Fertilizer Product *</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand font-semibold"
                >
                  {products.map((p) => (
                    <option key={p.productId} value={p.productId}>
                      {p.productName} ({p.productCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <span className="w-6 h-6 shrink-0 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">2</span>
                <h4 className="text-sm font-bold text-slate-900">Production details</h4>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Unique Batch ID *</label>
                <input
                  type="text"
                  required
                  autoCapitalize="characters"
                  placeholder="e.g. VAN-UREA-2026-001"
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand font-mono font-bold uppercase"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Standard format: VAN-[PRODUCT]-[YEAR]-[SEQUENCE]. Must be globally unique.
                </p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Manufacturing Facility Location *</label>
                <input
                  type="text"
                  required
                  autoComplete="off"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <span className="w-6 h-6 shrink-0 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">3</span>
                <h4 className="text-sm font-bold text-slate-900">Quantity</h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Production Quantity *</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    required
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Unit of Measurement</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand font-medium"
                  >
                    <option value="Bags">Bags (50kg Standard)</option>
                    <option value="Metric Tons">Metric Tons</option>
                    <option value="Kg">Kilograms (Kg)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <span className="w-6 h-6 shrink-0 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">4</span>
                <h4 className="text-sm font-bold text-slate-900">Dates</h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Manufacturing Date *</label>
                  <input
                    type="date"
                    required
                    value={productionDate}
                    onChange={(e) => setProductionDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <span className="w-6 h-6 shrink-0 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">5</span>
                <h4 className="text-sm font-bold text-slate-900">Quality control</h4>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Quality Control Status *</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setQcStatus('PASSED')}
                    className={`min-h-[44px] text-xs sm:text-sm font-bold rounded-xl border transition-all active:scale-[0.98] ${
                      qcStatus === 'PASSED'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-400 ring-2 ring-emerald-500'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    PASSED
                  </button>
                  <button
                    type="button"
                    onClick={() => setQcStatus('PENDING')}
                    className={`min-h-[44px] text-xs sm:text-sm font-bold rounded-xl border transition-all active:scale-[0.98] ${
                      qcStatus === 'PENDING'
                        ? 'bg-amber-100 text-amber-800 border-amber-400 ring-2 ring-amber-500'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    PENDING
                  </button>
                  <button
                    type="button"
                    onClick={() => setQcStatus('FAILED')}
                    className={`min-h-[44px] text-xs sm:text-sm font-bold rounded-xl border transition-all active:scale-[0.98] ${
                      qcStatus === 'FAILED'
                        ? 'bg-rose-100 text-rose-800 border-rose-400 ring-2 ring-rose-500'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    FAILED
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Note: Batches marked PENDING or FAILED cannot be dispatched into the supply chain until QC PASSED is certified.
                </p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">QC Test Remarks &amp; Lab Assays</label>
                <textarea
                  rows={3}
                  value={qcRemarks}
                  onChange={(e) => setQcRemarks(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="sticky bottom-0 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3 bg-white border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="touch-btn w-full sm:w-auto text-sm text-slate-600 bg-slate-50 hover:bg-slate-100 active:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="touch-btn w-full sm:w-auto bg-brand hover:bg-brand-medium active:bg-brand-dark text-white font-bold text-sm shadow"
                >
                  Register Batch &amp; Generate QR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Label Print Modal */}
      {printBatchModal && (
        <div className="modal-backdrop !items-start sm:!items-center overflow-y-auto">
          <QRLabelPrint
            batch={printBatchModal}
            onClose={() => setPrintBatchModal(null)}
          />
        </div>
      )}
    </div>
  );
};
