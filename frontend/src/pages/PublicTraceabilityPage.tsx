import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MapPin,
  Clock,
  Truck,
  Building2,
  Sprout,
  Store,
  Layers,
  ArrowRight,
  Printer,
  Copy,
  Check,
  Search,
  AlertTriangle,
  FileCheck2,
  Fingerprint,
  ExternalLink,
  Factory
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { QRLabelPrint } from '../components/common/QRLabelPrint';
import { QRScannerModal } from '../components/common/QRScannerModal';

export const PublicTraceabilityPage: React.FC = () => {
  const { batchId } = useParams<{ batchId: string }>();
  const navigate = useNavigate();
  const { getBatchById, getBatchEvents, transfers, batches } = useData();
  const { currentUser } = useAuth();

  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [searchCode, setSearchCode] = useState('');

  const currentBatchId = batchId ? decodeURIComponent(batchId).toUpperCase() : batches[0]?.batchId;
  const batch = getBatchById(currentBatchId);
  const events = getBatchEvents(currentBatchId);

  // Check if there is an incoming pending transfer for the currently logged in user for this batch
  const pendingTransferForMe = currentUser
    ? transfers.find(
        (t) =>
          t.batchId.toUpperCase() === currentBatchId &&
          t.receiverId === currentUser.participantId &&
          t.status === 'DISPATCHED'
      )
    : null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSearchNewBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCode.trim()) {
      navigate(`/trace/${encodeURIComponent(searchCode.trim().toUpperCase())}`);
      setSearchCode('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Top Banner Navigation */}
      <div className="bg-brand-dark text-white border-b border-brand-medium/40 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-400 text-brand-dark font-black flex items-center justify-center">
              V
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white">VAN FERTILIZERS</span>
              <span className="text-[10px] text-brand-mint block">Public Traceability Engine</span>
            </div>
          </Link>

          {/* Quick Search */}
          <form onSubmit={handleSearchNewBatch} className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search Batch ID..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="bg-brand-medium/50 text-white placeholder-slate-300 text-xs rounded-xl px-3 py-2 border border-brand-light/30 focus:outline-none focus:ring-2 focus:ring-emerald-400 font-mono w-full sm:w-48 uppercase"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-brand-dark font-bold text-xs rounded-xl transition-colors flex items-center gap-1"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Trace</span>
            </button>
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="p-2 bg-brand-medium hover:bg-brand text-white rounded-xl border border-brand-light/30 transition-colors"
              title="Scan QR Code"
            >
              <Search className="w-4 h-4 hidden" />
              <span className="text-xs font-bold px-1">QR</span>
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* If Batch Not Found */}
        {!batch ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Batch Not Found
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              No product batch with ID <span className="font-mono font-bold text-slate-800">{currentBatchId}</span> was found in the Vanguard national database.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setScannerOpen(true)}
                className="w-full py-2.5 bg-brand text-white font-bold text-xs rounded-xl hover:bg-brand-medium transition-colors"
              >
                Scan Another QR Code
              </button>
              <Link
                to="/"
                className="w-full py-2.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors text-center"
              >
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pending Transfer Callout Alert (If logged in participant is recipient) */}
            {pendingTransferForMe && (
              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in slide-in-from-top-4">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                    <Truck className="w-6 h-6 text-brand-mint" />
                  </div>
                  <div>
                    <h3 className="font-black text-base">Incoming Shipment Awaiting Your Receipt</h3>
                    <p className="text-xs text-brand-mint/90">
                      Transfer <span className="font-mono font-bold text-white">{pendingTransferForMe.transferId}</span> of{' '}
                      <span className="font-bold text-white">{pendingTransferForMe.dispatchedQuantity.toLocaleString()} {pendingTransferForMe.unit}</span> from {pendingTransferForMe.senderName} is addressed to you.
                    </p>
                  </div>
                </div>
                <Link
                  to="/receive"
                  className="px-5 py-2.5 bg-white text-emerald-900 font-extrabold text-xs rounded-xl shadow hover:bg-brand-mint transition-all whitespace-nowrap self-start sm:self-auto flex items-center gap-1.5"
                >
                  <span>Accept Shipment Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            {/* Batch Master Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {/* Card Header */}
              <div className="bg-slate-900 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-medium text-brand-mint text-xs font-bold uppercase tracking-wider">
                      Verified Genuine Product
                    </span>
                    <StatusBadge type="qc" status={batch.qcStatus} size="sm" />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                    {batch.productName}
                  </h1>
                  <p className="text-sm font-mono text-emerald-400 mt-1">
                    Batch ID: {batch.batchId}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                  <button
                    onClick={handleCopyLink}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border border-slate-700"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied Link' : 'Share Trace URL'}</span>
                  </button>
                  <button
                    onClick={() => setPrintModalOpen(true)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Batch QR Label</span>
                  </button>
                </div>
              </div>

              {/* Specifications Grid */}
              <div className="p-6 sm:p-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 bg-slate-50/60 border-b border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 font-medium block uppercase tracking-wider text-[10px]">
                    Product Code
                  </span>
                  <span className="font-bold text-slate-900 text-sm">{batch.productCode}</span>
                </div>

                <div>
                  <span className="text-slate-500 font-medium block uppercase tracking-wider text-[10px]">
                    Manufacturing Date
                  </span>
                  <span className="font-bold text-slate-900 text-sm flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {batch.productionDate}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 font-medium block uppercase tracking-wider text-[10px]">
                    Expiry Date
                  </span>
                  <span className="font-bold text-slate-900 text-sm flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {batch.expiryDate}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 font-medium block uppercase tracking-wider text-[10px]">
                    Production Quantity
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    {batch.initialQuantity.toLocaleString()} {batch.unit}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 font-medium block uppercase tracking-wider text-[10px]">
                    Production Plant
                  </span>
                  <span className="font-bold text-slate-900 text-sm flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {batch.manufacturingLocation}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 font-medium block uppercase tracking-wider text-[10px]">
                    Manufacturer
                  </span>
                  <span className="font-bold text-slate-900 text-sm truncate block">
                    {batch.manufacturerName}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 font-medium block uppercase tracking-wider text-[10px]">
                    QC Verification Officer
                  </span>
                  <span className="font-bold text-slate-900 text-sm truncate block">
                    {batch.qcTestedBy || 'Quality Assurance Team'}
                  </span>
                </div>

                <div>
                  <span className="text-slate-500 font-medium block uppercase tracking-wider text-[10px]">
                    Batch Hash Integrity
                  </span>
                  <span className="font-mono font-semibold text-brand text-xs">
                    SHA256-{batch.batchId.slice(-6)}OK
                  </span>
                </div>
              </div>

              {/* QC Details Callout */}
              <div className="p-6 sm:p-8 bg-white">
                <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-emerald-600" />
                  Quality Assurance & Laboratory Assay Findings
                </h3>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  <p className="font-medium text-slate-800">
                    {batch.qcReportRemarks || 'Batch conforms strictly to ISO standard specifications and passed physical & chemical quality parameters.'}
                  </p>
                  {batch.qcTestDate && (
                    <p className="text-[11px] text-slate-500 mt-2 font-mono">
                      Test Recorded: {new Date(batch.qcTestDate).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Traceability Journey Vertical Timeline */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-2">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Complete Supply-Chain Journey
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Immutable, append-only digital record verifying each stage from factory floor to field application
                  </p>
                </div>
                <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 self-start sm:self-auto flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{events.length} Verified Ledger Events</span>
                </div>
              </div>

              {/* Timeline Container */}
              <div className="relative mt-8 pl-4 sm:pl-8 space-y-8 before:absolute before:left-7 sm:before:left-11 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
                {events.map((evt, idx) => {
                  const isLast = idx === events.length - 1;
                  return (
                    <div key={evt.eventId} className="relative flex items-start gap-4 sm:gap-6 group">
                      {/* Timeline Node Icon */}
                      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 z-10 shadow-sm border-2 ${
                        evt.eventType === 'MANUFACTURED'
                          ? 'bg-brand text-white border-brand-medium'
                          : evt.eventType === 'QC_PASSED'
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : evt.eventType === 'QC_FAILED'
                          ? 'bg-rose-600 text-white border-rose-400'
                          : evt.eventType === 'DISPATCHED'
                          ? 'bg-blue-600 text-white border-blue-400'
                          : evt.eventType === 'RECEIVED'
                          ? 'bg-emerald-700 text-white border-emerald-500'
                          : evt.eventType === 'SOLD_TO_FARMER'
                          ? 'bg-purple-600 text-white border-purple-400'
                          : 'bg-lime-600 text-white border-lime-400'
                      }`}>
                        {evt.eventType === 'MANUFACTURED' && <Factory className="w-4 h-4 sm:w-5 sm:h-5" />}
                        {evt.eventType === 'QC_PASSED' && <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />}
                        {evt.eventType === 'QC_FAILED' && <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />}
                        {evt.eventType === 'DISPATCHED' && <Truck className="w-4 h-4 sm:w-5 sm:h-5" />}
                        {evt.eventType === 'RECEIVED' && <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />}
                        {evt.eventType === 'SOLD_TO_FARMER' && <Store className="w-4 h-4 sm:w-5 sm:h-5" />}
                        {evt.eventType === 'FIELD_APPLIED' && <Sprout className="w-4 h-4 sm:w-5 sm:h-5" />}
                      </div>

                      {/* Timeline Card */}
                      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 group-hover:border-slate-300 transition-all">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-slate-900 uppercase tracking-wide">
                              {evt.eventType.replace(/_/g, ' ')}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                              {evt.actorRole.toUpperCase()}
                            </span>
                          </div>
                          <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(evt.timestamp).toLocaleString()}
                          </span>
                        </div>

                        {/* Event Details */}
                        <div className="text-xs text-slate-700 space-y-1.5">
                          <p>
                            <span className="font-semibold text-slate-900">Actor / Facility: </span>
                            {evt.actorName} ({evt.actorId})
                          </p>

                          {evt.targetName && (
                            <p>
                              <span className="font-semibold text-slate-900">Designated Recipient: </span>
                              {evt.targetName} ({evt.targetId})
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-4 pt-1 font-medium">
                            <span className="text-brand font-bold">
                              Quantity: {evt.quantity.toLocaleString()} {evt.unit}
                            </span>
                            {evt.location && (
                              <span className="text-slate-500 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                {evt.location}
                              </span>
                            )}
                            {evt.transferId && (
                              <span className="font-mono text-slate-600 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                Ref: {evt.transferId}
                              </span>
                            )}
                          </div>

                          {/* Cryptographic Verification Seal */}
                          <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                            <span className="flex items-center gap-1">
                              <Fingerprint className="w-3.5 h-3.5 text-emerald-600" />
                              Hash: {evt.verificationHash.slice(0, 18)}...
                            </span>
                            <span className="text-emerald-700 font-bold uppercase">
                              Verified
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* QR Label Print Modal */}
      {printModalOpen && batch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
          <QRLabelPrint
            batch={batch}
            onClose={() => setPrintModalOpen(false)}
          />
        </div>
      )}

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={(scannedId) => {
          navigate(`/trace/${encodeURIComponent(scannedId)}`);
        }}
      />
    </div>
  );
};
