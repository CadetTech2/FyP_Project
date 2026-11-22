import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Store,
  ArrowRight,
  Boxes,
  FileCheck2,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export const FarmerDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { farmerRecords, transfers, batches } = useData();

  if (!currentUser) return null;

  const myPurchases = farmerRecords.filter((r) => r.farmerId === currentUser.participantId);
  const totalBags = myPurchases.reduce((sum, r) => sum + r.purchaseQuantity, 0);

  // Check if dealer sent a transfer to this farmer
  const pendingDeliveries = transfers.filter(
    (t) => t.receiverId === currentUser.participantId && t.status === 'DISPATCHED'
  );

  return (
    <div className="space-y-4 sm:space-y-6 max-w-5xl mx-auto min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black break-words text-slate-900 tracking-tight">
              {currentUser.fullName}
            </h1>
            <span className="px-2 py-0.5 rounded bg-lime-100 text-lime-900 text-[10px] font-extrabold uppercase">
              Registered Farmer
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 break-words">
            {currentUser.organizationName} • Participant ID: <span className="font-mono font-bold text-slate-700">{currentUser.participantId}</span> • {currentUser.city}
          </p>
        </div>
      </div>

      {/* Big primary actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link to="/farmer/scan" className="min-h-[60px] px-4 py-3 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-black text-base rounded-2xl shadow flex items-center justify-center gap-2">
          <QrCode className="w-6 h-6" /><span>Scan Product</span>
        </Link>
        <Link to="/farmer/purchases" className="min-h-[60px] px-4 py-3 bg-white hover:bg-slate-50 active:bg-slate-100 text-brand-dark border-2 border-brand font-black text-base rounded-2xl shadow-sm flex items-center justify-center gap-2">
          <Boxes className="w-6 h-6" /><span>My Products</span>
        </Link>
        <Link to="/farmer/purchases" className="min-h-[60px] px-4 py-3 bg-white hover:bg-slate-50 active:bg-slate-100 text-brand-dark border-2 border-brand font-black text-base rounded-2xl shadow-sm flex items-center justify-center gap-2">
          <Sprout className="w-6 h-6" /><span>Field Applications</span>
        </Link>
      </div>

      {/* Prominent Pending Delivery Callout */}
      {pendingDeliveries.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-4 sm:p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Store className="w-7 h-7 text-lime-300" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-lime-300">
                Dealer Transfer Waiting
              </span>
              <h3 className="text-base sm:text-lg font-black mt-1 break-words">
                Fertilizer Purchased from {pendingDeliveries[0].senderName}!
              </h3>
              <p className="text-sm text-lime-100">
                {pendingDeliveries[0].dispatchedQuantity.toLocaleString()} {pendingDeliveries[0].unit} of {pendingDeliveries[0].productName} is ready to be confirmed into your farm log.
              </p>
            </div>
          </div>
          <Link
            to="/receive"
            className="w-full sm:w-auto min-h-[48px] justify-center px-6 py-3 bg-white text-emerald-900 font-extrabold text-sm rounded-xl shadow hover:bg-brand-mint active:bg-emerald-100 transition-all flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirm Receipt</span>
          </Link>
        </div>
      )}

      {/* Action Banner: Mobile Camera Scan */}
      <div className="bg-gradient-to-br from-brand-dark to-slate-900 p-4 sm:p-8 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-brand-medium">
        <div className="space-y-2 min-w-0">
          <div className="inline-flex max-w-full items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Anti-Counterfeiting & Genuine Quality Guarantee</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            Verify Product Bags with QR Scan
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md">
            Scan any Vanguard fertilizer bag in your field to see the exact manufacturing plant, lab QC test results, and verified dealer authenticity.
          </p>
        </div>

        <div className="w-full md:w-auto">
          <Link
            to="/farmer/scan"
            className="w-full sm:w-auto min-h-[56px] active:bg-emerald-600 px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-brand-dark font-black text-sm uppercase tracking-wider rounded-2xl transition-all shadow-lg lg:hover:scale-105 flex items-center justify-center gap-2"
          >
            <QrCode className="w-6 h-6 text-brand-dark" />
            <span>Scan Product QR</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Verified Bags</span>
            <Boxes className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {totalBags.toLocaleString()} <span className="text-xs font-normal text-slate-500">Bags</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">100% Genuine Vanguard Stock</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Purchased Batches</span>
            <Sprout className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-black text-slate-900">{myPurchases.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Applied across fields</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Verified Dealer Source</span>
            <Store className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-sm font-bold text-slate-900 mt-1 truncate">
            {myPurchases[0]?.dealerName || 'Authorized Local Dealer'}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Licensed Agri Partner</p>
        </div>
      </div>

      {/* Recent Purchases & Field Applications */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-slate-900">My Purchased Fertilizers & Field Log</h3>
            <p className="text-xs text-slate-500">Traceable bags received and applied on your farmland</p>
          </div>
          <Link
            to="/farmer/purchases"
            className="min-h-[44px] text-sm font-bold text-brand hover:underline active:opacity-70 flex items-center gap-1"
          >
            <span>View All Records</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {myPurchases.length === 0 ? (
          <div className="p-6 sm:p-12 text-center text-slate-400">
            <Sprout className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h4 className="font-bold text-sm text-slate-800">No Farm Purchases Logged Yet</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              When you purchase fertilizer bags from your local dealer, scan the QR code to verify authenticity and record your purchase.
            </p>
            <Link
              to="/farmer/scan"
              className="min-h-[48px] px-5 py-2 bg-brand text-white font-bold text-sm rounded-xl shadow inline-flex active:bg-brand-dark items-center gap-1.5"
            >
              <QrCode className="w-4 h-4" />
              <span>Scan First Product Bag</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {myPurchases.map((rec) => (
              <div
                key={rec.recordId}
                className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-xs text-brand break-all">{rec.batchId}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                      <CheckCircle2 className="w-3 h-3" />
                      GENUINE
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-slate-900 mt-1 break-words">{rec.productName}</h4>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-500 mt-1">
                    <span>Purchased from: <strong className="text-slate-800">{rec.dealerName}</strong></span>
                    <span>Quantity: <strong className="text-emerald-700">{rec.purchaseQuantity} {rec.unit}</strong></span>
                    <span>Date: {rec.purchaseDate}</span>
                  </div>
                </div>

                <Link
                  to={`/trace/${encodeURIComponent(rec.batchId)}`}
                  className="w-full sm:w-auto min-h-[44px] justify-center px-4 py-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1"
                >
                  <span>View Complete Journey</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
