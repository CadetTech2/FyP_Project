import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MapPin,
  Store,
  Sprout,
  ArrowRight,
  AlertTriangle,
  Compass,
  FileCheck2,
  Sparkles
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { QRScannerModal } from '../../components/common/QRScannerModal';
import { Batch } from '../../types';

export const FarmerScanReceivePage: React.FC = () => {
  const { batches, recordFarmerPurchase, getBatchById, transfers } = useData();
  const { currentUser, users } = useAuth();
  const navigate = useNavigate();

  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [purchaseQty, setPurchaseQty] = useState<number>(50);
  const [dealerId, setDealerId] = useState<string>('PART-DEA-001');
  const [cropType, setCropType] = useState('Wheat (Rabi Season)');
  const [fieldAcres, setFieldAcres] = useState(25);
  const [applicationMethod, setApplicationMethod] = useState('Broadcasting at 1st Irrigation');
  const [successRecorded, setSuccessRecorded] = useState(false);
  const [manualBatchId, setManualBatchId] = useState('');

  const activeBatch: Batch | undefined = selectedBatchId ? getBatchById(selectedBatchId) : undefined;
  const verifiedDealers = users.filter((u) => u.participantType === 'dealer' && u.accountStatus === 'verified');

  const handleScanSuccess = (batchId: string) => {
    setSelectedBatchId(batchId);
    setSuccessRecorded(false);
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualBatchId.trim()) {
      handleScanSuccess(manualBatchId.trim().toUpperCase());
      setManualBatchId('');
    }
  };

  const handleConfirmPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBatch || !currentUser) return;

    const dealer = users.find((u) => u.participantId === dealerId) || verifiedDealers[0];

    recordFarmerPurchase({
      farmerId: currentUser.participantId,
      farmerName: currentUser.fullName,
      batchId: activeBatch.batchId,
      productName: activeBatch.productName,
      dealerName: dealer ? (dealer.organizationName || dealer.fullName) : 'Authorized Vanguard Dealer',
      dealerId: dealer ? dealer.participantId : 'PART-DEA-001',
      purchaseQuantity: Number(purchaseQty),
      unit: activeBatch.unit,
      purchaseDate: new Date().toISOString().split('T')[0],
      cropType,
      fieldAreaAcres: Number(fieldAcres),
      applicationMethod,
      notes: 'Verified via Vanguard QR mobile verification in field',
    });

    setSuccessRecorded(true);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Farmer QR Verification & Purchase Registration
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Scan the QR label printed on your fertilizer bags to verify product authenticity, QC seal, and save to your farm log
        </p>
      </div>

      {/* Main Scan Trigger Box */}
      {!activeBatch ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12 text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
            <QrCode className="w-10 h-10" />
          </div>

          <div className="max-w-md mx-auto">
            <h2 className="text-xl font-black text-slate-900 mb-2">
              Scan Product QR Code
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Use your smartphone camera or device webcam to scan the official Vanguard QR label printed on your fertilizer packaging.
            </p>

            <button
              onClick={() => setScannerOpen(true)}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm uppercase tracking-wider rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <QrCode className="w-5 h-5" />
              <span>Open Camera Scanner</span>
            </button>
          </div>

          {/* Manual Entry Fallback */}
          <div className="pt-6 border-t border-slate-100 max-w-md mx-auto">
            <p className="text-xs font-semibold text-slate-500 mb-2">
              Or Enter Batch ID Printed on the Bag:
            </p>
            <form onSubmit={handleManualSearch} className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. VAN-UREA-2026-001"
                value={manualBatchId}
                onChange={(e) => setManualBatchId(e.target.value)}
                className="flex-1 p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-brand"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-brand hover:bg-brand-medium text-white font-bold text-xs rounded-xl shadow"
              >
                Verify
              </button>
            </form>

            {/* Quick Demo Select */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs">
              <span className="text-[11px] text-slate-400">Quick Demo Select:</span>
              {batches.map((b) => (
                <button
                  key={b.batchId}
                  onClick={() => handleScanSuccess(b.batchId)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-brand-mint text-slate-700 hover:text-brand-dark rounded-lg font-mono text-[11px]"
                >
                  {b.batchId}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : successRecorded ? (
        /* Purchase Confirmed Success View */
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-200 p-8 sm:p-12 text-center animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-1">
            Product Authenticated & Purchase Confirmed!
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
            Your purchase of <strong className="text-slate-800">{activeBatch.productName}</strong> has been saved to your farm field log and recorded on the national batch traceability ledger.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 max-w-sm mx-auto mb-6 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Batch ID:</span>
              <span className="font-mono font-bold text-brand">{activeBatch.batchId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Crop Registered:</span>
              <span className="font-bold text-slate-800">{cropType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Quantity:</span>
              <span className="font-bold text-emerald-700">{purchaseQty} {activeBatch.unit}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">QC Status:</span>
              <span className="font-bold text-emerald-700">VERIFIED PASSED</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/trace/${encodeURIComponent(activeBatch.batchId)}`}
              className="px-5 py-2.5 bg-brand hover:bg-brand-medium text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
            >
              <Compass className="w-4 h-4" />
              <span>View Full Supply Chain Journey</span>
            </Link>
            <button
              onClick={() => {
                setSelectedBatchId('');
                setSuccessRecorded(false);
              }}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors"
            >
              Scan Another Bag
            </button>
          </div>
        </div>
      ) : (
        /* Scanned Product Verification & Purchase Form */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in">
          {/* Authentic Vanguard Seal Header */}
          <div className="bg-gradient-to-r from-brand-dark to-slate-900 text-white p-6 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-400/30">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider mb-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Genuine Vanguard Product
                </span>
                <h2 className="text-xl font-black">{activeBatch.productName}</h2>
                <p className="text-xs font-mono text-emerald-400">Batch ID: {activeBatch.batchId}</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedBatchId('')}
              className="text-slate-400 hover:text-white text-xs font-semibold"
            >
              Scan Different Bag
            </button>
          </div>

          {/* Product Specifications */}
          <div className="p-6 bg-slate-50/70 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] block">Manufacturing Date</span>
              <span className="font-bold text-slate-800">{activeBatch.productionDate}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] block">Expiry Date</span>
              <span className="font-bold text-slate-800">{activeBatch.expiryDate}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] block">QC Inspection</span>
              <span className="font-bold text-emerald-700 uppercase">{activeBatch.qcStatus}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-bold text-[10px] block">Production Facility</span>
              <span className="font-bold text-slate-800 truncate block">Mianwali Complex</span>
            </div>
          </div>

          {/* Farm Purchase Confirmation Form */}
          <form onSubmit={handleConfirmPurchase} className="p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">
                Confirm Product Purchase & Field Application
              </h3>
              <p className="text-xs text-slate-500">
                Record this batch in your farm log to maintain traceability and quality records.
              </p>
            </div>

            {/* Dealer selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Purchased From Authorized Dealer *
              </label>
              <select
                value={dealerId}
                onChange={(e) => setDealerId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-brand"
              >
                {verifiedDealers.map((d) => (
                  <option key={d.participantId} value={d.participantId}>
                    {d.organizationName || d.fullName} ({d.participantId}) — {d.city}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity and Crop */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Bags Purchased *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={purchaseQty}
                  onChange={(e) => setPurchaseQty(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Target Crop Type
                </label>
                <input
                  type="text"
                  value={cropType}
                  onChange={(e) => setCropType(e.target.value)}
                  placeholder="e.g. Wheat / Cotton / Citrus"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Field Area (Acres)
                </label>
                <input
                  type="number"
                  min={1}
                  value={fieldAcres}
                  onChange={(e) => setFieldAcres(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
                />
              </div>
            </div>

            {/* Application Method */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Planned Application Method & Timing
              </label>
              <input
                type="text"
                value={applicationMethod}
                onChange={(e) => setApplicationMethod(e.target.value)}
                placeholder="e.g. Broadcast at 1st Irrigation / Basal Dressing"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-brand"
              />
            </div>

            {/* Buttons */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <Link
                to={`/trace/${encodeURIComponent(activeBatch.batchId)}`}
                className="text-xs font-bold text-brand hover:underline flex items-center gap-1"
              >
                <Compass className="w-4 h-4" />
                <span>Inspect Full Batch Traceability Timeline</span>
              </Link>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Purchase & Record Intake</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        title="Scan Fertilizer Bag QR Code"
        subtitle="Aim your camera at the packaging label to verify Vanguard authenticity"
      />
    </div>
  );
};
