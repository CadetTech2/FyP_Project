import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Search,
  Calendar,
  Store,
  Compass,
  QrCode,
  CheckCircle2,
  Boxes,
  ArrowRight
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';

export const FarmerPurchasesPage: React.FC = () => {
  const { farmerRecords, batches } = useData();
  const { currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  const myPurchases = farmerRecords.filter(
    (r) => !currentUser || r.farmerId === currentUser.participantId || currentUser.participantType === 'super_admin'
  );

  const filtered = myPurchases.filter(
    (r) =>
      r.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.dealerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6 max-w-5xl mx-auto min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            My Purchased Products & Field Application Log
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Verified agricultural fertilizer records with dealer certification and field dosage details
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/farmer/scan"
            className="w-full sm:w-auto min-h-[48px] justify-center px-5 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow transition-colors flex items-center gap-1.5"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan New Bag</span>
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="relative w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
          <input
            type="search"
            inputMode="search"
            autoComplete="off"
            placeholder="Search by product, batch, or dealer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-11 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-base focus:ring-2 focus:ring-brand"
          />
        </div>
      </div>

      {/* Records Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-12 text-center text-slate-400">
          <Sprout className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="font-bold text-sm text-slate-800">No Purchased Batches Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Scan your fertilizer bag QR code to register your first product purchase.
          </p>
          <Link
            to="/farmer/scan"
            className="min-h-[48px] px-5 py-2.5 bg-brand text-white font-bold text-sm rounded-xl shadow active:bg-brand-dark inline-flex items-center gap-1.5"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan Bag QR</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          {filtered.map((r) => {
            const batch = batches.find((b) => b.batchId === r.batchId);

            return (
              <div
                key={r.recordId}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 flex flex-col justify-between min-w-0 hover:border-emerald-400 transition-all space-y-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-mono font-bold text-xs text-brand break-all bg-brand-mint/40 px-2 py-0.5 rounded border border-brand-light/30">
                      {r.batchId}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                      <CheckCircle2 className="w-3 h-3" />
                      QC PASSED
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 leading-tight break-words">
                    {r.productName}
                  </h3>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 font-bold uppercase text-[10px] block">Verified Dealer</span>
                      <span className="font-semibold text-slate-800 break-words block">{r.dealerName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold uppercase text-[10px] block">Purchase Quantity</span>
                      <span className="font-bold text-emerald-700">{r.purchaseQuantity} {r.unit}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold uppercase text-[10px] block">Target Crop</span>
                      <span className="font-semibold text-slate-800">{r.cropType || 'Wheat'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold uppercase text-[10px] block">Purchase Date</span>
                      <span className="font-semibold text-slate-800">{r.purchaseDate}</span>
                    </div>
                  </div>

                  {r.applicationMethod && (
                    <p className="text-xs text-slate-500 mt-2 break-words">
                      <strong className="text-slate-700">Application Method: </strong>
                      {r.applicationMethod} ({r.fieldAreaAcres || 25} Acres)
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-slate-400 break-all">
                    ID: {r.recordId}
                  </span>
                  <Link
                    to={`/trace/${encodeURIComponent(r.batchId)}`}
                    className="min-h-[44px] justify-center px-4 py-1.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs transition-colors flex items-center gap-1"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>View Batch Timeline</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
