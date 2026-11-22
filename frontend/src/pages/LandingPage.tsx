import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  QrCode,
  Search,
  CheckCircle2,
  ArrowRight,
  Truck,
  Building2,
  Sprout,
  Layers,
  ChevronRight,
  Sparkles,
  BarChart3,
  Factory,
  Store
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { QRScannerModal } from '../components/common/QRScannerModal';

export const LandingPage: React.FC = () => {
  const { currentUser, users, switchUser } = useAuth();
  const { batches } = useData();
  const navigate = useNavigate();
  const [searchBatch, setSearchBatch] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchBatch.trim()) {
      navigate(`/trace/${encodeURIComponent(searchBatch.trim().toUpperCase())}`);
    }
  };

  const handleQuickDemoRole = (participantId: string, targetPath: string) => {
    switchUser(participantId);
    navigate(targetPath);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navigation */}
      <nav className="bg-brand-dark text-white border-b border-brand-medium/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-brand-medium flex items-center justify-center font-black text-xl text-brand-dark shadow">
              V
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base sm:text-lg text-white">VANGUARD</span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-brand-medium text-brand-mint font-semibold">
                  TRACE
                </span>
              </div>
              <p className="hidden sm:block text-[10px] text-brand-mint/70 uppercase tracking-wider">
                Industrial Batch-to-Field Traceability System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setScannerOpen(true)}
              className="flex items-center gap-1.5 px-3 min-h-[40px] shrink-0 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow"
            >
              <QrCode className="w-4 h-4" />
              <span>Scan QR</span>
            </button>
            {currentUser ? (
              <Link
                to={
                  currentUser.participantType === 'super_admin'
                    ? '/admin'
                    : currentUser.participantType === 'manufacturer'
                    ? '/manufacturer'
                    : currentUser.participantType === 'farmer'
                    ? '/farmer'
                    : '/dashboard'
                }
                className="px-3 sm:px-4 min-h-[40px] inline-flex items-center truncate max-w-[9rem] sm:max-w-none bg-brand-emerald hover:bg-emerald-500 text-brand-dark font-bold text-xs rounded-xl transition-colors shadow"
              >
                Go to Dashboard ({currentUser.fullName.split(' ')[0]})
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 min-h-[40px] inline-flex items-center bg-brand-medium hover:bg-brand text-xs font-semibold text-white rounded-xl transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-3 min-h-[40px] inline-flex items-center bg-brand-emerald hover:bg-emerald-500 text-xs font-bold text-brand-dark rounded-xl transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-brand-dark via-brand to-slate-900 text-white pt-10 sm:pt-16 pb-20 sm:pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-medium/60 border border-brand-light/30 text-brand-mint text-xs font-semibold mb-6 shadow-sm text-left max-w-full">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Cryptographically Verified Multi-Tier Supply Chain</span>
          </div>

          <h1 className="text-3xl min-[400px]:text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-6">
            Complete Digital History from{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-lime-300">
              Batch to Field
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed font-normal">
            Track Vanguard fertilizer products through every verified intermediary with immutable Batch IDs and QR code verification. Ensure genuine quality, prevent counterfeit stock, and provide end-to-end transparency for farmers.
          </p>

          {/* Quick Search & Trace Form */}
          <div className="max-w-2xl mx-auto bg-white/10 backdrop-blur-md p-2.5 rounded-2xl border border-white/20 shadow-2xl">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="search" enterKeyHint="search" autoComplete="off" autoCapitalize="characters"
                  placeholder="Enter Batch ID (e.g. VAN-UREA-2026-001)..."
                  value={searchBatch}
                  onChange={(e) => setSearchBatch(e.target.value)}
                  className="w-full pl-11 pr-4 h-12 bg-white text-slate-900 placeholder-slate-400 font-mono text-base sm:text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 sm:flex-none min-h-[48px] px-6 py-3 active:scale-[0.98] bg-emerald-500 hover:bg-emerald-400 text-brand-dark font-extrabold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <span>Trace Batch</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  className="px-4 min-h-[48px] min-w-[48px] active:scale-95 bg-brand-medium hover:bg-brand text-white font-bold text-sm rounded-xl transition-all border border-brand-light/40 flex items-center justify-center"
                  title="Scan with Camera"
                >
                  <QrCode className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>

          {/* Sample Batches Quick Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Quick Demo Batches:</span>
            {batches.map((b) => (
              <button
                key={b.batchId}
                onClick={() => navigate(`/trace/${encodeURIComponent(b.batchId)}`)}
                className="px-3 min-h-[40px] max-w-full break-all rounded-lg bg-white/10 hover:bg-white/20 text-brand-mint font-mono border border-white/10 transition-colors"
              >
                {b.batchId} ({b.qcStatus})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* One-Click Role Simulator Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>One-Click Role Simulator</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Experience the 6 Supply Chain Tiers
              </h2>
              <p className="text-sm text-slate-500">
                Instantly switch roles to test manufacturing, dispatches, QR receipts, and farmer verification.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold text-brand hover:text-brand-medium"
            >
              <span>Custom Login / Password</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {/* 1. Super Admin */}
            <div
              onClick={() => handleQuickDemoRole('PART-ADM-001', '/admin')}
              role="button"
              tabIndex={0}
              className="p-4 sm:p-5 min-h-[44px] active:scale-[0.99] active:bg-white rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-lg bg-slate-50/50 hover:bg-white transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  PART-ADM-001
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-emerald-700 transition-colors">
                1. Super Administrator
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-3">
                Verify participants, configure dynamic supply-chain stages & rules, audit all transfers.
              </p>
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Open Admin Portal <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* 2. Manufacturer */}
            <div
              onClick={() => handleQuickDemoRole('PART-MAN-001', '/manufacturer')}
              role="button"
              tabIndex={0}
              className="p-4 sm:p-5 min-h-[44px] active:scale-[0.99] active:bg-white rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-lg bg-slate-50/50 hover:bg-white transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-brand-mint text-brand-dark flex items-center justify-center font-bold">
                  <Factory className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-brand bg-brand-mint/40 px-2 py-0.5 rounded border border-brand-light/30">
                  PART-MAN-001
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-brand transition-colors">
                2. VAN Manufacturer
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-3">
                Create production batches, record QC tests, generate QR labels, dispatch stock.
              </p>
              <span className="text-xs font-semibold text-brand flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Open Factory Portal <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* 3. Distributor */}
            <div
              onClick={() => handleQuickDemoRole('PART-DIS-001', '/dashboard')}
              role="button"
              tabIndex={0}
              className="p-4 sm:p-5 min-h-[44px] active:scale-[0.99] active:bg-white rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-lg bg-slate-50/50 hover:bg-white transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  PART-DIS-001
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-700 transition-colors">
                3. Tier-1 Distributor
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-3">
                Scan batch QR to receive 2,000 bags from VAN, update warehouse inventory, dispatch to sub-distributor.
              </p>
              <span className="text-xs font-semibold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Open Distributor Depot <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* 4. Sub-Distributor */}
            <div
              onClick={() => handleQuickDemoRole('PART-SUB-001', '/dashboard')}
              role="button"
              tabIndex={0}
              className="p-4 sm:p-5 min-h-[44px] active:scale-[0.99] active:bg-white rounded-xl border border-slate-200 hover:border-amber-500 hover:shadow-lg bg-slate-50/50 hover:bg-white transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                  <Truck className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  PART-SUB-001
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-amber-700 transition-colors">
                4. Sub-Distributor / Logistics Hub
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-3">
                Confirm incoming shipment via QR scan, split batches, dispatch to licensed retail dealers.
              </p>
              <span className="text-xs font-semibold text-amber-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Open Logistics Hub <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* 5. Dealer / Seller */}
            <div
              onClick={() => handleQuickDemoRole('PART-DEA-001', '/dashboard')}
              role="button"
              tabIndex={0}
              className="p-4 sm:p-5 min-h-[44px] active:scale-[0.99] active:bg-white rounded-xl border border-slate-200 hover:border-purple-500 hover:shadow-lg bg-slate-50/50 hover:bg-white transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
                  <Store className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                  PART-DEA-001
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-purple-700 transition-colors">
                5. Dealer / Agri Store
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-3">
                Scan received stock, manage local store inventory, sell and transfer product bags to farmers.
              </p>
              <span className="text-xs font-semibold text-purple-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Open Dealer Center <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* 6. Farmer */}
            <div
              onClick={() => handleQuickDemoRole('PART-FAR-001', '/farmer')}
              role="button"
              tabIndex={0}
              className="p-4 sm:p-5 min-h-[44px] active:scale-[0.99] active:bg-white rounded-xl border border-slate-200 hover:border-lime-500 hover:shadow-lg bg-slate-50/50 hover:bg-white transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-lime-100 text-lime-800 flex items-center justify-center font-bold">
                  <Sprout className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-lime-700 bg-lime-50 px-2 py-0.5 rounded border border-lime-200">
                  PART-FAR-001
                </span>
              </div>
              <h3 className="font-bold text-base text-slate-900 group-hover:text-lime-700 transition-colors">
                6. Farmer / End Producer
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-3">
                Scan bag QR with mobile camera, verify genuine Vanguard QC seal, view complete journey, log field dosage.
              </p>
              <span className="text-xs font-semibold text-lime-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                Open Farmer View <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Supply Chain Visualization Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Dynamic Supply Chain Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">
            Not Hardcoded. Fully Configurable.
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            The administrator can configure intermediary tiers, enable direct manufacturer-to-dealer transfers, or introduce regional logistics depots dynamically without code changes.
          </p>
        </div>

        <div className="bg-white p-4 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 relative">
            <div className="flex flex-col items-center text-center p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <div className="w-12 h-12 rounded-xl bg-brand text-white flex items-center justify-center font-bold text-lg mb-3 shadow">
                1
              </div>
              <h4 className="font-bold text-sm text-slate-900">VAN Manufacturer</h4>
              <p className="text-xs text-slate-500 mt-1">Batch creation, QC testing, QR label generation</p>
            </div>

            <div className="flex flex-col items-center text-center p-4 rounded-xl bg-blue-50/60 border border-blue-200">
              <div className="w-12 h-12 rounded-xl bg-blue-700 text-white flex items-center justify-center font-bold text-lg mb-3 shadow">
                2
              </div>
              <h4 className="font-bold text-sm text-slate-900">Distributor</h4>
              <p className="text-xs text-slate-500 mt-1">QR scan receipt, bulk inventory, regional transit</p>
            </div>

            <div className="flex flex-col items-center text-center p-4 rounded-xl bg-amber-50/60 border border-amber-200">
              <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold text-lg mb-3 shadow">
                3
              </div>
              <h4 className="font-bold text-sm text-slate-900">Sub-Distributor</h4>
              <p className="text-xs text-slate-500 mt-1">Logistics hub, divisional dispatch to dealers</p>
            </div>

            <div className="flex flex-col items-center text-center p-4 rounded-xl bg-purple-50/60 border border-purple-200">
              <div className="w-12 h-12 rounded-xl bg-purple-700 text-white flex items-center justify-center font-bold text-lg mb-3 shadow">
                4
              </div>
              <h4 className="font-bold text-sm text-slate-900">Dealer / Retailer</h4>
              <p className="text-xs text-slate-500 mt-1">Retail store inventory, direct sale to farmers</p>
            </div>

            <div className="flex flex-col items-center text-center p-4 rounded-xl bg-lime-50/60 border border-lime-200">
              <div className="w-12 h-12 rounded-xl bg-lime-600 text-white flex items-center justify-center font-bold text-lg mb-3 shadow">
                5
              </div>
              <h4 className="font-bold text-sm text-slate-900">Farmer / Field</h4>
              <p className="text-xs text-slate-500 mt-1">QR verification, product confirmation, field application</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-10 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">VAN Fertilizers</span>
            <span>•</span>
            <span>Batch-to-Field Traceability Platform</span>
          </div>
          <div>
            <span>Namal University FYP • M. Ashir Khan & Asim Abid</span>
          </div>
        </div>
      </footer>

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={(batchId) => navigate(`/trace/${encodeURIComponent(batchId)}`)}
      />
    </div>
  );
};
