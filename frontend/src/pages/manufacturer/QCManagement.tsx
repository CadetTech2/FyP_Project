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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Quality Control & Analytical Assurance
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Mandatory gatekeeper: Batches cannot be dispatched into the supply chain unless verified as QC PASSED
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-1.5 border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>ISO 9001:2015 Compliant Laboratory</span>
          </span>
        </div>
      </div>

      {notification && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white p-2 rounded-2xl shadow-sm gap-2">
        {(['ALL', 'PENDING', 'PASSED', 'FAILED'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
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
        <div className="overflow-x-auto">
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
      </div>

      {/* QC Test Modal */}
      {selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Laboratory QC Certification
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  Batch: {selectedBatch.batchId} • {selectedBatch.productName}
                </p>
              </div>
              <StatusBadge type="qc" status={selectedBatch.qcStatus} size="sm" />
            </div>

            <form onSubmit={handleQCSubmit} className="space-y-4">
              {/* Decision Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Quality Audit Decision *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setQcDecision('PASSED')}
                    className={`py-3 rounded-xl border text-center transition-all ${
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
                    className={`py-3 rounded-xl border text-center transition-all ${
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nutrient Content Assay (%)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 46.2%"
                    value={activeNutrient}
                    onChange={(e) => setActiveNutrient(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Moisture Content (%)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 0.28%"
                    value={moisture}
                    onChange={(e) => setMoisture(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-brand"
                  />
                </div>
              </div>

              {/* Tested By */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Certifying QC Specialist / Chemist *
                </label>
                <input
                  type="text"
                  required
                  value={testedBy}
                  onChange={(e) => setTestedBy(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
                />
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Lab Assay Remarks & Certification Notes *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Granulometry, chemical analysis, spectrophotometry results..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedBatch(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand hover:bg-brand-medium text-white font-bold text-xs rounded-xl shadow"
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
