import React, { useState } from 'react';
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  FlaskConical,
  ShieldCheck,
  Search,
  ExternalLink
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Batch, QCStatus } from '../../types';

export const QCManagement: React.FC = () => {
  const { batches, updateQCStatus } = useData();
  const { currentUser } = useAuth();

  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [qcDecision, setQcDecision] = useState<QCStatus>('PASSED');
  const [remarks, setRemarks] = useState('');
  const [testedBy, setTestedBy] = useState('Dr. Tariq Mahmood (Lead Chemist)');
  const [activeNutrient, setActiveNutrient] = useState('46.2%');
  const [moisture, setMoisture] = useState('0.28%');
  const [notification, setNotification] = useState<string | null>(null);
  const [tab, setTab] = useState<'ALL' | 'PENDING' | 'PASSED' | 'FAILED'>('ALL');

  const filteredBatches = batches.filter((b) => {
    if (tab === 'ALL') return true;
    return b.qcStatus === tab;
  });

  const handleOpenQCModal = (batch: Batch) => {
    setSelectedBatch(batch);
    setQcDecision(batch.qcStatus === 'FAILED' ? 'PASSED' : batch.qcStatus);
    setRemarks(batch.qcReportRemarks || '');
    setTestedBy(batch.qcTestedBy || currentUser?.fullName || 'Dr. Tariq Mahmood (Lead QC Specialist)');
  };

  const handleQCSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;

    const fullRemarks = `${remarks.trim()} | Nutrient Assay: ${activeNutrient}, Moisture: ${moisture}.`;

    const res = updateQCStatus(selectedBatch.batchId, qcDecision, fullRemarks, testedBy);

    if (res.success) {
      setNotification(`QC results certified for Batch ${selectedBatch.batchId} as ${qcDecision}!`);
      setTimeout(() => setNotification(null), 4000);
      setSelectedBatch(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            Quality Control & Analytical Assurance
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Mandatory gatekeeper: Batches cannot be dispatched into the supply chain unless verified as QC PASSED
          </p>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-1.5 border border-emerald-200 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="break-words">ISO 9001:2015 Compliant Laboratory</span>
          </span>
        </div>
      </div>

      {notification && (
        <div className="p-3 sm:p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-start gap-2 break-words" role="status">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{notification}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex overflow-x-auto bg-white p-2 rounded-2xl shadow-sm gap-2 border border-slate-100">
        {(['ALL', 'PENDING', 'PASSED', 'FAILED'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold transition-all active:scale-[0.98] ${
              tab === t
                ? 'bg-brand text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {t === 'ALL' ? 'All Batches' : `${t} (${batches.filter((b) => b.qcStatus === t).length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="table-scroll hidden md:block">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Batch ID</th>
                <th className="py-3 px-4">Product Formulation</th>
                <th className="py-3 px-4">Production Qty</th>
                <th className="py-3 px-4">QC Status</th>
                <th className="py-3 px-4">Inspection Summary</th>
                <th className="py-3 px-4 text-center">QC Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredBatches.map((b) => (
                <tr key={b.batchId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-brand">{b.batchId}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{b.productName}</td>
                  <td className="py-3 px-4 font-bold text-slate-800">
                    {b.initialQuantity.toLocaleString()} {b.unit}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge type="qc" status={b.qcStatus} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                    {b.qcReportRemarks || 'No lab remarks entered.'}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleOpenQCModal(b)}
                      className="px-3 py-1.5 bg-brand-mint text-brand-dark hover:bg-emerald-200 rounded-lg font-bold text-[11px] transition-colors shadow-sm flex items-center justify-center gap-1 mx-auto"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>{b.qcStatus === 'PENDING' ? 'Perform Test' : 'Update Assays'}</span>
                    </button>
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
                  <p className="font-semibold text-slate-900 text-sm break-words">{b.productName}</p>
                </div>
                <StatusBadge type="qc" status={b.qcStatus} size="sm" />
              </div>
              <p className="text-xs text-slate-600">
                Qty: <span className="font-bold text-slate-800">{b.initialQuantity.toLocaleString()} {b.unit}</span>
              </p>
              <details className="text-xs text-slate-600">
                <summary className="cursor-pointer min-h-[32px] flex items-center font-semibold text-slate-500">Inspection summary</summary>
                <p className="mt-1 break-words">{b.qcReportRemarks || 'No lab remarks entered.'}</p>
              </details>
              <button
                onClick={() => handleOpenQCModal(b)}
                className="touch-btn w-full bg-brand-mint text-brand-dark hover:bg-emerald-200 active:bg-emerald-200 text-sm"
              >
                <FlaskConical className="w-4 h-4" />
                <span>{b.qcStatus === 'PENDING' ? 'Perform Test' : 'Update Assays'}</span>
              </button>
            </div>
          ))}
        </div>
        {filteredBatches.length === 0 && (
          <div className="p-8 text-center text-sm text-slate-500">No batches in this QC category.</div>
        )}
      </div>

      {/* QC Test Modal */}
      {selectedBatch && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel p-4 sm:p-6">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900">
                  Laboratory QC Certification
                </h3>
                <p className="text-xs text-slate-500 font-mono break-all">
                  Batch: {selectedBatch.batchId} • {selectedBatch.productName}
                </p>
              </div>
              <StatusBadge type="qc" status={selectedBatch.qcStatus} size="sm" />
            </div>

            <form autoComplete="off" onSubmit={handleQCSubmit} className="space-y-4">
              {/* Decision Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Quality Audit Decision *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setQcDecision('PASSED')}
                    className={`min-h-[64px] py-3 px-2 rounded-xl border text-center active:scale-[0.98] transition-all ${
                      qcDecision === 'PASSED'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-extrabold ring-2 ring-emerald-500'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-emerald-600" />
                    <span className="text-xs">PASSED (Eligible for Dispatch)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setQcDecision('FAILED')}
                    className={`min-h-[64px] py-3 px-2 rounded-xl border text-center active:scale-[0.98] transition-all ${
                      qcDecision === 'FAILED'
                        ? 'bg-rose-50 border-rose-500 text-rose-800 font-extrabold ring-2 ring-rose-500'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <XCircle className="w-5 h-5 mx-auto mb-1 text-rose-600" />
                    <span className="text-xs">FAILED (Block & Quarantine)</span>
                  </button>
                </div>
              </div>

              {/* Lab Parameters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Nutrient Content Assay (%)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="e.g. 46.2%"
                    value={activeNutrient}
                    onChange={(e) => setActiveNutrient(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Moisture Content (%)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder="e.g. 0.28%"
                    value={moisture}
                    onChange={(e) => setMoisture(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand"
                  />
                </div>
              </div>

              {/* Tested By */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Certifying QC Specialist / Chemist *
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  required
                  value={testedBy}
                  onChange={(e) => setTestedBy(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                />
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Lab Assay Remarks & Certification Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Granulometry, chemical analysis, spectrophotometry results..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="sticky bottom-0 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3 bg-white border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedBatch(null)}
                  className="touch-btn w-full sm:w-auto text-sm text-slate-600 bg-slate-50 hover:bg-slate-100 active:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="touch-btn w-full sm:w-auto bg-brand hover:bg-brand-medium active:bg-brand-dark text-white font-bold text-sm shadow"
                >
                  Confirm & Certify QC Result
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
