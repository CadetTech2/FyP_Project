import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { QrCode, Printer, Download, Search, CheckCircle2, ShieldCheck, Layers } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { QRLabelPrint } from '../../components/common/QRLabelPrint';

export const QRLabelGenerator: React.FC = () => {
  const { batches } = useData();
  const [searchParams] = useSearchParams();
  const queryBatchId = searchParams.get('batchId');

  const initialBatch = queryBatchId
    ? batches.find((b) => b.batchId === queryBatchId) || batches[0]
    : batches[0];

  const [selectedBatchId, setSelectedBatchId] = useState<string>(initialBatch?.batchId || '');
  const activeBatch = batches.find((b) => b.batchId === selectedBatchId) || batches[0];

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            Batch QR Label Generator & Export
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Print and download serialized tamper-evident Vanguard packaging labels for production bags
          </p>
        </div>
      </div>

      {/* Batch Selector Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex-1 w-full sm:max-w-md min-w-0">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Select Active Production Batch:
          </label>
          <select
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold truncate text-slate-900 focus:ring-2 focus:ring-brand font-mono"
          >
            {batches.map((b) => (
              <option key={b.batchId} value={b.batchId}>
                {b.batchId} — {b.productName} ({b.qcStatus})
              </option>
            ))}
          </select>
        </div>

        {activeBatch && (
          <div className="flex items-center justify-around sm:justify-start gap-3 text-xs bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
            <div>
              <span className="text-slate-400 font-bold uppercase block text-[10px]">QC State</span>
              <span className={`font-bold uppercase ${activeBatch.qcStatus === 'PASSED' ? 'text-emerald-700' : 'text-amber-700'}`}>
                {activeBatch.qcStatus}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200"></div>
            <div>
              <span className="text-slate-400 font-bold uppercase block text-[10px]">Total Production</span>
              <span className="font-bold text-slate-800">
                {activeBatch.initialQuantity.toLocaleString()} {activeBatch.unit}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Label Preview Card */}
      {activeBatch ? (
        <div className="bg-slate-100 p-2 sm:p-6 lg:p-10 rounded-2xl min-w-0 print:bg-white print:p-0 print:border-0 border border-slate-200 flex flex-col items-center justify-center">
          <div className="w-full max-w-xl min-w-0">
            <QRLabelPrint batch={activeBatch} />
          </div>
          <p className="text-xs text-slate-500 mt-4 sm:mt-6 text-center max-w-md px-2 print:hidden">
            The batch QR code remains immutable throughout its entire supply chain journey from factory floor to distributor, dealer, and final farmer.
          </p>
        </div>
      ) : (
        <div className="bg-white p-8 sm:p-12 text-center rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm">No batches available to generate labels.</p>
        </div>
      )}
    </div>
  );
};
