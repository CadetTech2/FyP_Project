import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Search,
  QrCode,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Truck,
  Building2,
  Store,
  Sprout,
  Factory
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { QRScannerModal } from '../../components/common/QRScannerModal';

export const TraceabilityTimelinePage: React.FC = () => {
  const { batches } = useData();
  const navigate = useNavigate();
  const [searchBatchId, setSearchBatchId] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchBatchId.trim()) {
      navigate(`/trace/${encodeURIComponent(searchBatchId.trim().toUpperCase())}`);
    }
  };

  const handleScanSuccess = (batchId: string) => {
    navigate(`/trace/${encodeURIComponent(batchId)}`);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Batch Traceability Search & Timeline Explorer
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Investigate the complete historical lifecycle and custody trail of any serialized Vanguard fertilizer batch
        </p>
      </div>

      {/* Search & Scan Box */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Enter Product Batch Identification:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="e.g. VAN-UREA-2026-001"
                  value={searchBatchId}
                  onChange={(e) => setSearchBatchId(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-300 rounded-xl font-mono text-sm uppercase focus:ring-2 focus:ring-brand focus:border-brand"
                />
                <Search className="w-5 h-5 text-slate-400 absolute right-3 top-3.5" />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-brand hover:bg-brand-medium text-white font-extrabold text-xs rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Explore Timeline</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
                title="Scan QR Code with Camera"
              >
                <QrCode className="w-4 h-4" />
                <span className="hidden sm:inline">Camera Scan</span>
              </button>
            </div>
          </div>
        </form>

        {/* Quick Batch Select Pills */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Or Choose from Active Batches in the System:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {batches.map((b) => (
              <div
                key={b.batchId}
                onClick={() => navigate(`/trace/${encodeURIComponent(b.batchId)}`)}
                className="p-3 bg-slate-50 hover:bg-brand-mint/20 border border-slate-200 hover:border-brand rounded-xl cursor-pointer transition-all flex items-center justify-between group"
              >
                <div>
                  <span className="font-mono font-bold text-xs text-brand block">
                    {b.batchId}
                  </span>
                  <span className="text-xs font-semibold text-slate-800">
                    {b.productName}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
};
