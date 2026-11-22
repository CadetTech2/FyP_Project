import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, Download, CheckCircle2, ShieldCheck, Copy, Check, ExternalLink } from 'lucide-react';
import { Batch } from '../../types';

interface QRLabelPrintProps {
  batch: Batch;
  onClose?: () => void;
}

export const QRLabelPrint: React.FC<QRLabelPrintProps> = ({ batch, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const labelRef = useRef<HTMLDivElement>(null);

  // Generate QR Code URL
  useEffect(() => {
    const origin = window.location.origin;
    const traceUrl = `${origin}/trace/${encodeURIComponent(batch.batchId)}`;

    QRCode.toDataURL(traceUrl, {
      width: 400,
      margin: 1,
      color: {
        dark: '#0f291e',
        light: '#ffffff',
      },
    })
      .then((url) => {
        setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('Error generating QR code:', err);
      });
  }, [batch]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `QR_LABEL_${batch.batchId}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyLink = () => {
    const origin = window.location.origin;
    const traceUrl = `${origin}/trace/${encodeURIComponent(batch.batchId)}`;
    navigator.clipboard.writeText(traceUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden w-full max-w-xl mx-auto min-w-0 print:shadow-none print:border-0 print:rounded-none">
      {/* Action Header (Hidden during print) */}
      <div className="print:hidden relative bg-slate-900 text-white px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-bold text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Official Batch QR Label
          </h3>
          <p className="text-xs text-slate-300">Authorized Vanguard Manufacturing Tracking Tag</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="touch-btn !px-3 flex-1 sm:flex-none bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-xs font-medium rounded-lg text-slate-200 hover:text-white transition-colors flex items-center gap-1.5 border border-slate-700"
            title="Copy Trace URL"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy URL'}
          </button>
          <button
            onClick={handleDownload}
            className="touch-btn !px-3 flex-1 sm:flex-none bg-brand-medium hover:bg-brand active:bg-brand-dark text-xs font-medium rounded-lg text-white transition-colors flex items-center gap-1.5 shadow"
            title="Download QR Image"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
          <button
            onClick={handlePrint}
            className="touch-btn !px-3 flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-xs font-bold rounded-lg text-white transition-colors flex items-center gap-1.5 shadow"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Label
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="touch-btn !px-0 w-11 text-slate-300 hover:text-white hover:bg-slate-800 active:bg-slate-700 text-base absolute top-2 right-2 sm:static sm:ml-2"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Printable Industrial Label Area */}
      <div
        ref={labelRef}
        className="p-3 sm:p-6 bg-white text-slate-900 border-2 border-slate-800 rounded-none m-2 sm:m-4 shadow-sm min-w-0 print:m-0 print:p-6"
      >
        {/* Label Header */}
        <div className="border-b-2 border-slate-800 pb-3 flex flex-wrap items-center justify-between gap-2 print:flex-nowrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 shrink-0 bg-brand-dark rounded-lg flex items-center justify-center text-white font-black text-lg tracking-wider">
              VAN
            </div>
            <div>
              <h2 className="font-extrabold text-sm sm:text-base tracking-wide text-brand-dark uppercase">
                Vanguard Fertilizers
              </h2>
              <p className="text-[10px] text-slate-600 font-medium tracking-wider uppercase">
                National Batch-to-Field Traceability System
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded border border-emerald-300">
              <CheckCircle2 className="w-3 h-3 text-emerald-700" />
              QC PASSED
            </span>
            <p className="text-[9px] text-slate-500 font-mono mt-0.5">ISO 9001:2015 CERTIFIED</p>
          </div>
        </div>

        {/* Product & Batch Section */}
        <div className="grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-4 my-4 items-center">
          {/* Left: Product & Batch Details */}
          <div className="sm:col-span-7 print:col-span-7 space-y-2.5 text-left min-w-0">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Product Name
              </span>
              <p className="font-extrabold text-base text-slate-900 leading-tight break-words">
                {batch.productName}
              </p>
              <p className="text-xs text-brand font-semibold">{batch.productCode}</p>
            </div>

            <div className="bg-slate-100 p-2 rounded border border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Official Batch Identification (Batch ID)
              </span>
              <p className="font-mono font-black text-sm text-brand-dark tracking-wider break-all">
                {batch.batchId}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-[10px] font-medium text-slate-500 uppercase block">
                  Mfg Date
                </span>
                <p className="font-bold text-slate-800">{batch.productionDate}</p>
              </div>
              <div>
                <span className="text-[10px] font-medium text-slate-500 uppercase block">
                  Expiry Date
                </span>
                <p className="font-bold text-slate-800">{batch.expiryDate}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-200">
              <div>
                <span className="text-[10px] font-medium text-slate-500 uppercase block">
                  Batch Qty
                </span>
                <p className="font-bold text-slate-800">
                  {batch.initialQuantity.toLocaleString()} {batch.unit}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-medium text-slate-500 uppercase block">
                  Facility
                </span>
                <p className="font-bold text-slate-800 truncate" title={batch.manufacturingLocation}>
                  Mianwali Complex
                </p>
              </div>
            </div>
          </div>

          {/* Right: High-Res QR Code */}
          <div className="sm:col-span-5 print:col-span-5 flex flex-col items-center justify-center p-2 sm:border-l print:border-l border-t sm:border-t-0 print:border-t-0 border-slate-200">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR code for ${batch.batchId}`}
                className="w-full max-w-[12rem] sm:max-w-none sm:w-36 aspect-square h-auto sm:h-36 print:w-36 print:h-36 border border-slate-300 rounded-md p-1 shadow-sm"
              />
            ) : (
              <div className="w-full max-w-[12rem] sm:max-w-none sm:w-36 aspect-square h-auto sm:h-36 bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                Generating QR...
              </div>
            )}
            <p className="text-[9px] font-bold text-center text-slate-600 mt-2 tracking-wide uppercase">
              Scan with Smartphone or App
            </p>
            <p className="text-[8px] text-slate-400 font-mono">Secured by Cryptographic Trace Engine</p>
          </div>
        </div>

        {/* Footer Warning & Trace instruction */}
        <div className="border-t-2 border-slate-800 pt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[9px] text-slate-600">
          <div>
            <p className="font-semibold text-slate-700">Tamper-Evident Anti-Counterfeiting Security Tag</p>
            <p>Verify genuine Vanguard product before field application.</p>
          </div>
          <div className="text-right font-mono text-[8px] text-slate-400">
            VAN-TRACE-TAG-v1.4
          </div>
        </div>
      </div>
    </div>
  );
};
