import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  UserCheck,
  ChevronDown,
  LogOut,
  RotateCcw,
  Sparkles,
  QrCode,
  Search,
  CloudOff,
  Cloud,
  CheckCircle2,
  Building,
  User,
  Menu
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { QRScannerModal } from './QRScannerModal';

const PAGE_TITLES: [string, string][] = [
  ['/admin/users', 'User Directory'],
  ['/admin/verification', 'Participant Verification'],
  ['/admin/products', 'Product Catalog'],
  ['/admin/batches', 'Production Batches'],
  ['/admin/supply-chain', 'Supply Chain Config'],
  ['/admin/transfers', 'Transfer Monitoring'],
  ['/admin', 'Admin Dashboard'],
  ['/manufacturer/products', 'Product Catalog'],
  ['/manufacturer/batches', 'Batch Production'],
  ['/manufacturer/qc', 'QC Management'],
  ['/manufacturer/qr-labels', 'QR Label Generator'],
  ['/manufacturer', 'Manufacturer Dashboard'],
  ['/farmer/scan', 'Scan QR & Verify'],
  ['/farmer/purchases', 'My Farm Log & Products'],
  ['/farmer', 'Farmer Dashboard'],
  ['/dashboard', 'Operations Dashboard'],
  ['/transfers', 'Transfer History'],
  ['/dispatch', 'Dispatch Stock'],
  ['/receive', 'Receive Stock'],
  ['/inventory', 'Inventory'],
  ['/traceability', 'Batch Traceability'],
];

interface HeaderProps {
  onMenuClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const location = useLocation();
  const pageTitle = PAGE_TITLES.find(([p]) => location.pathname.startsWith(p))?.[1] ?? 'VAN Trace';
  const { currentUser, logout, switchUser, users, isFirebaseActive } = useAuth();
  const { resetToInitialDemoData } = useData();
  const navigate = useNavigate();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [quickScanOpen, setQuickScanOpen] = useState(false);
  const [searchBatchId, setSearchBatchId] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchBatchId.trim()) {
      navigate(`/trace/${encodeURIComponent(searchBatchId.trim().toUpperCase())}`);
      setSearchBatchId('');
    }
  };

  const handleScanSuccess = (batchId: string) => {
    navigate(`/trace/${encodeURIComponent(batchId)}`);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-brand-dark text-white shadow-md border-b border-brand-medium/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
            {/* Left: Brand Identity */}
            <div className="flex items-center gap-1 sm:gap-4 min-w-0">
              {onMenuClick && currentUser && (
                <button
                  onClick={onMenuClick}
                  aria-label="Open navigation menu"
                  className="lg:hidden -ml-2 w-11 h-11 flex items-center justify-center rounded-xl text-white hover:bg-brand-medium/50 active:bg-brand-medium"
                >
                  <Menu className="w-6 h-6" />
                </button>
              )}
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 rounded-xl bg-gradient-to-br from-emerald-400 to-brand-medium flex items-center justify-center font-black text-xl text-brand-dark shadow-sm group-hover:scale-105 transition-transform">
                  V
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-lg tracking-tight text-white group-hover:text-brand-mint transition-colors">
                      VAN
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-brand-medium text-brand-mint font-semibold">
                      TRACE
                    </span>
                  </div>
                  <p className="hidden sm:block text-[10px] text-brand-mint/70 tracking-wider uppercase font-medium">
                    Batch-to-Field Traceability System
                  </p>
                </div>
              </Link>
            </div>

            {/* Middle: Quick Batch Search */}
            <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="text"
                  placeholder="Trace Batch ID (e.g. VAN-UREA-2026-001)..."
                  value={searchBatchId}
                  onChange={(e) => setSearchBatchId(e.target.value)}
                  className="w-full bg-brand-medium/50 hover:bg-brand-medium/70 focus:bg-brand-dark text-white placeholder-slate-300 text-xs rounded-xl pl-9 pr-20 py-2 border border-brand-light/30 focus:outline-none focus:ring-2 focus:ring-brand-emerald focus:border-transparent transition-all font-mono"
                />
                <Search className="w-4 h-4 text-slate-300 absolute left-3 top-2.5" />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1 px-2.5 py-1 bg-brand-emerald hover:bg-emerald-500 text-brand-dark font-bold text-[11px] rounded-lg transition-colors"
                >
                  Trace
                </button>
              </form>
            </div>

            {/* Right: Actions, Scan, Switcher, User */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Scan Button */}
              <button
                onClick={() => setQuickScanOpen(true)}
                className="flex items-center justify-center gap-1.5 px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm hover:shadow"
                title="Open QR Scanner"
              >
                <QrCode className="w-4 h-4" />
                <span className="hidden sm:inline">Scan QR</span>
              </button>

              {/* Data Mode Indicator */}
              <div
                className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 bg-brand-medium/40 border border-brand-light/30 rounded-lg text-[11px]"
                title={isFirebaseActive ? 'Connected to Firebase Cloud' : 'Running in Offline Demo Mode with local persistence'}
              >
                {isFirebaseActive ? (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-sky-400" />
                    <span className="text-sky-200 font-medium">Cloud Active</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-amber-300" />
                    <span className="text-amber-200 font-medium">Demo Mode</span>
                  </>
                )}
              </div>

              {/* Reset Demo Data Button */}
              <button
                onClick={() => {
                  if (confirm('Reset application to original sample demo data? This will reset all batches and transactions.')) {
                    resetToInitialDemoData();
                  }
                }}
                className="hidden lg:flex items-center gap-1 text-[11px] text-slate-300 hover:text-white px-2 py-1 rounded hover:bg-brand-medium/50 transition-colors"
                title="Reset to fresh demo data"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Demo</span>
              </button>

              {/* User / Switcher Dropdown */}
              {currentUser ? (
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 pl-2 pr-2 sm:pr-3 py-1.5 min-h-[40px] rounded-xl bg-brand-medium/60 hover:bg-brand-medium border border-brand-light/30 transition-all text-left"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs border border-emerald-400/30">
                      {currentUser.fullName.charAt(0)}
                    </div>
                    <div className="hidden sm:block text-left">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-white truncate max-w-[120px]">
                          {currentUser.fullName}
                        </span>
                        {currentUser.accountStatus === 'verified' && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] text-brand-mint/80 font-mono block uppercase">
                        {currentUser.participantType.replace('_', ' ')}
                      </span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div
                      className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-[3.75rem] sm:top-auto mt-0 sm:mt-2 w-auto sm:w-72 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-100"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      {/* Active Profile Header */}
                      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Active Participant
                        </p>
                        <p className="font-bold text-sm text-slate-900 truncate">
                          {currentUser.fullName}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {currentUser.organizationName}
                        </p>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/60">
                          <span className="text-[11px] font-mono text-brand font-semibold">
                            {currentUser.participantId}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            currentUser.accountStatus === 'verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {currentUser.accountStatus.replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      {/* Quick Role Switcher (Essential for testing all 6 tiers) */}
                      <div className="px-4 py-2 bg-emerald-50/50">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-600" />
                          Quick Switch Role (Demo):
                        </p>
                      </div>

                      <div className="max-h-[50vh] sm:max-h-56 overflow-y-auto divide-y divide-slate-100">
                        {users.map((u) => (
                          <button
                            key={u.participantId}
                            onClick={() => switchUser(u.participantId)}
                            className={`w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors flex items-center justify-between ${
                              currentUser.participantId === u.participantId ? 'bg-brand-mint/30 font-semibold' : ''
                            }`}
                          >
                            <div>
                              <p className="text-xs font-bold text-slate-800 leading-snug">
                                {u.fullName}
                              </p>
                              <p className="text-[10px] text-slate-500 font-mono">
                                {u.participantId} • {u.participantType.replace('_', ' ')}
                              </p>
                            </div>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                              u.accountStatus === 'verified' ? 'text-emerald-700 bg-emerald-100' : 'text-amber-700 bg-amber-100'
                            }`}>
                              {u.accountStatus === 'verified' ? 'VER' : 'PEND'}
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* Logout */}
                      <div className="pt-2 border-t border-slate-100 px-2">
                        <button
                          onClick={() => {
                            logout();
                            navigate('/login');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-3 sm:py-2 text-sm sm:text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-3 py-1.5 bg-brand-medium hover:bg-brand text-xs font-semibold rounded-xl text-white transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    className="px-3 py-1.5 bg-brand-emerald hover:bg-emerald-500 text-xs font-bold rounded-xl text-brand-dark transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile sub-bar: current page + quick trace search */}
        <div className="md:hidden border-t border-brand-medium/40 bg-brand-dark/95 px-3 py-2 space-y-2">
          {currentUser && (
            <p className="lg:hidden text-[11px] font-semibold uppercase tracking-wider text-brand-mint/80 truncate">
              {pageTitle}
            </p>
          )}
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              inputMode="text"
              autoCapitalize="characters"
              placeholder="Trace Batch ID..."
              value={searchBatchId}
              onChange={(e) => setSearchBatchId(e.target.value)}
              className="w-full bg-brand-medium/50 text-white placeholder-slate-300 text-base rounded-xl pl-10 pr-20 h-11 border border-brand-light/30 focus:outline-none focus:ring-2 focus:ring-brand-emerald font-mono"
            />
            <Search className="w-4 h-4 text-slate-300 absolute left-3.5 top-3.5" />
            <button
              type="submit"
              className="absolute right-1 top-1 h-9 px-3 bg-brand-emerald active:bg-emerald-500 text-brand-dark font-bold text-xs rounded-lg"
            >
              Trace
            </button>
          </form>
        </div>
      </header>

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={quickScanOpen}
        onClose={() => setQuickScanOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </>
  );
};
