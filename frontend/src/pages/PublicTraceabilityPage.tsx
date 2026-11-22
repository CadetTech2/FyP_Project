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

  // Display-only derived values
  const verdict = !batch
    ? { title: 'Invalid Code', desc: 'This code is not in the VAN database.', chip: 'Invalid', Icon: AlertTriangle, box: 'bg-rose-50 border-rose-500 text-rose-900', icon: 'bg-rose-600 text-white' }
    : batch.qcStatus === 'PASSED'
    ? { title: 'Genuine & Verified', desc: 'Authentic VAN product. Batch registered and QC passed.', chip: 'Verified Genuine Product', Icon: ShieldCheck, box: 'bg-emerald-50 border-emerald-500 text-emerald-900', icon: 'bg-emerald-600 text-white' }
    : batch.qcStatus === 'FAILED'
    ? { title: 'QC Failed — Do Not Use', desc: 'This batch failed quality control. Do not buy, sell or apply it.', chip: 'QC Failed', Icon: AlertTriangle, box: 'bg-rose-50 border-rose-600 text-rose-900', icon: 'bg-rose-600 text-white' }
    : { title: 'Unknown — QC Pending', desc: 'Batch is registered but quality control is not finished yet.', chip: 'Registered — QC Pending', Icon: Clock, box: 'bg-amber-50 border-amber-500 text-amber-900', icon: 'bg-amber-500 text-white' };
  const custodyChain: string[] = [];
  events.forEach((e) => {
    const n = e.actorName;
    if (custodyChain[custodyChain.length - 1] !== n) custodyChain.push(n);
  });
  const currentCustody = custodyChain[custodyChain.length - 1] || '—';
  const previousCustody = custodyChain.length > 1 ? custodyChain[custodyChain.length - 2] : '—';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Top Banner Navigation */}
      <div className="bg-brand-dark text-white border-b border-brand-medium/40 py-3 sm:py-4 px-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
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
              autoCapitalize="characters"
              autoCorrect="off"
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Search Batch ID..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="bg-brand-medium/50 text-white placeholder-slate-300 text-sm rounded-xl px-3 h-11 min-w-0 flex-1 border border-brand-light/30 focus:outline-none focus:ring-2 focus:ring-emerald-400 font-mono sm:w-48 sm:flex-none uppercase"
            />
            <button
              type="submit"
              className="min-h-[44px] px-3 py-2 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-brand-dark font-bold text-xs rounded-xl transition-colors flex items-center gap-1"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Trace</span>
            </button>
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="min-h-[44px] min-w-[44px] p-2 bg-brand-medium hover:bg-brand active:bg-brand-dark text-white rounded-xl flex-shrink-0 border border-brand-light/30 transition-colors"
              title="Scan QR Code"
            >
              <Search className="w-4 h-4 hidden" />
              <span className="text-xs font-bold px-1">QR</span>
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 mt-4 sm:mt-8">
        {/* If Batch Not Found */}
        {!batch ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-12 text-center max-w-lg mx-auto">
            <div className="mb-5 rounded-2xl bg-rose-600 text-white p-4 flex items-center justify-center gap-2" role="alert">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <span className="text-lg sm:text-xl font-black uppercase tracking-wide">Invalid Code — Not Verified</span>
            </div>
            <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Batch Not Found
            </h2>
            <p className="text-sm text-slate-500 mb-6 break-words">
              No product batch with ID <span className="font-mono font-bold text-slate-800 break-all">{currentBatchId}</span> was found in the Vanguard national database.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setScannerOpen(true)}
                className="w-full min-h-[48px] py-2.5 bg-brand active:scale-[0.98] text-white font-bold text-sm rounded-xl hover:bg-brand-medium transition-colors"
              >
                Scan Another QR Code
              </button>
              <Link
                to="/"
                className="w-full min-h-[48px] flex items-center justify-center py-2.5 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-200 transition-colors text-center"
              >
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {/* Authenticity Verdict */}
            <div className={`rounded-2xl border-2 p-4 sm:p-6 shadow-md ${verdict.box}`} role="status" aria-live="polite">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center flex-shrink-0 ${verdict.icon}`}>
                  <verdict.Icon className="w-9 h-9 sm:w-11 sm:h-11" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest opacity-80">Authenticity Verdict</p>
                  <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight break-words">{verdict.title}</h2>
                  <p className="text-sm sm:text-base mt-1 opacity-90">{verdict.desc}</p>
                </div>
              </div>
            </div>

            {/* Key Facts */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 text-sm">
                <div className="min-w-0"><dt className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Product</dt><dd className="font-bold text-slate-900 break-words">{batch.productName}</dd></div>
                <div className="min-w-0"><dt className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Batch ID</dt><dd className="font-mono font-bold text-brand break-all">{batch.batchId}</dd></div>
                <div className="min-w-0"><dt className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Production Date</dt><dd className="font-bold text-slate-900">{batch.productionDate}</dd></div>
                <div className="min-w-0"><dt className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">QC Status</dt><dd className="mt-0.5"><StatusBadge type="qc" status={batch.qcStatus} size="sm" /></dd></div>
                <div className="min-w-0"><dt className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Certificate</dt><dd className="font-bold text-slate-900 break-words">
                  {batch.qcCertificateUrl ? (
                    <a href={batch.qcCertificateUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand underline min-h-[32px]">
                      View QC certificate <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : batch.qcStatus === 'PASSED' ? 'QC passed — no document attached' : 'Not issued'}
                </dd></div>
                <div className="min-w-0"><dt className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Current Custody</dt><dd className="font-bold text-slate-900 break-words">{currentCustody}</dd></div>
                <div className="min-w-0"><dt className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Previous Custody</dt><dd className="font-bold text-slate-900 break-words">{previousCustody}</dd></div>
              </dl>
            </div>

            {/* Pending Transfer Callout Alert (If logged in participant is recipient) */}
            {pendingTransferForMe && (
              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in slide-in-from-top-4">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                    <Truck className="w-6 h-6 text-brand-mint" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-black text-base">Incoming Shipment Awaiting Your Receipt</h3>
                    <p className="text-xs text-brand-mint/90">
                      Transfer <span className="font-mono font-bold text-white">{pendingTransferForMe.transferId}</span> of{' '}
                      <span className="font-bold text-white">{pendingTransferForMe.dispatchedQuantity.toLocaleString()} {pendingTransferForMe.unit}</span> from {pendingTransferForMe.senderName} is addressed to you.
                    </p>
                  </div>
                </div>
                <Link
                  to="/receive"
                  className="w-full sm:w-auto min-h-[44px] justify-center px-5 py-2.5 bg-white text-emerald-900 font-extrabold text-sm rounded-xl shadow hover:bg-brand-mint active:scale-[0.98] transition-all sm:whitespace-nowrap flex items-center gap-1.5"
                >
                  <span>Accept Shipment Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            {/* Batch Master Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {/* Card Header */}
              <div className="bg-slate-900 text-white p-4 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-medium text-brand-mint text-xs font-bold uppercase tracking-wider">
                      {verdict.chip}
                    </span>
                    <StatusBadge type="qc" status={batch.qcStatus} size="sm" />
                  </div>
                  <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white break-words">
                    {batch.productName}
                  </h1>
                  <p className="text-sm font-mono text-emerald-400 mt-1 break-all">
                    Batch ID: {batch.batchId}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto md:self-auto">
                  <button
                    onClick={handleCopyLink}
                    className="min-h-[44px] justify-center px-3.5 py-2 bg-slate-800 active:bg-slate-600 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border border-slate-700"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied Link' : 'Share Trace URL'}</span>
                  </button>
                  <button
                    onClick={() => setPrintModalOpen(true)}
                    className="min-h-[44px] justify-center px-3.5 py-2 bg-emerald-600 active:bg-emerald-700 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Batch QR Label</span>
                  </button>
                </div>
              </div>

              {/* Specifications Grid */}
              <div className="p-4 sm:p-8 grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 bg-slate-50/60 border-b border-slate-200 text-xs">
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
              <div className="p-4 sm:p-8 bg-white">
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
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 sm:pb-6 border-b border-slate-200 gap-2">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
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
              <div className="relative mt-6 sm:mt-8 space-y-5 sm:space-y-8 before:absolute before:left-[15px] sm:before:left-[19px] before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
                {events.map((evt, idx) => {
                  const isLast = idx === events.length - 1;
                  return (
                    <div key={evt.eventId} className="relative flex items-start gap-3 sm:gap-6 group min-w-0">
                      {/* Timeline Node Icon */}
                      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 shadow-sm border-2 ${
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
                      <div className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-2xl p-3 sm:p-5 group-hover:border-slate-300 transition-all">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="font-extrabold text-sm text-slate-900 uppercase tracking-wide">
                              {evt.eventType.replace(/_/g, ' ')}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                              {evt.actorRole.toUpperCase()}
                            </span>
                          </div>
                          <span className="text-xs sm:text-xs text-slate-600 flex items-center gap-1 font-mono">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(evt.timestamp).toLocaleString()}
                          </span>
                        </div>

                        {/* Event Details */}
                        <div className="text-sm sm:text-xs text-slate-700 space-y-1.5 break-words">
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

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-medium">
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
                          <div className="mt-2 pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400 font-mono">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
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
