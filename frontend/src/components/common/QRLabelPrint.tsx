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
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-w-xl mx-auto">
      {/* Action Header (Hidden during print) */}
      <div className="print:hidden bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Official Batch QR Label
          </h3>
          <p className="text-xs text-slate-300">Authorized Vanguard Manufacturing Tracking Tag</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg text-slate-200 hover:text-white transition-colors flex items-center gap-1.5 border border-slate-700"
            title="Copy Trace URL"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy URL'}
          </button>
          <button
            onClick={handleDownload}
            className="px-3 py-1.5 bg-brand-medium hover:bg-brand text-xs font-medium rounded-lg text-white transition-colors flex items-center gap-1.5 shadow"
            title="Download QR Image"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
          <button
            onClick={handlePrint}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold rounded-lg text-white transition-colors flex items-center gap-1.5 shadow"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Label
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white px-2 py-1 text-sm font-semibold ml-2"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Printable Industrial Label Area */}
      <div
        ref={labelRef}
        className="p-6 bg-white text-slate-900 border-2 border-slate-800 rounded-none m-4 shadow-sm"
      >
        {/* Label Header */}
        <div className="border-b-2 border-slate-800 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-brand-dark rounded-lg flex items-center justify-center text-white font-black text-lg tracking-wider">
              VAN
            </div>
            <div>
              <h2 className="font-extrabold text-base tracking-wide text-brand-dark uppercase">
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
        <div className="grid grid-cols-12 gap-4 my-4 items-center">
          {/* Left: Product & Batch Details */}
          <div className="col-span-7 space-y-2.5 text-left">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Product Name
              </span>
              <p className="font-extrabold text-base text-slate-900 leading-tight">
                {batch.productName}
              </p>
              <p className="text-xs text-brand font-semibold">{batch.productCode}</p>
            </div>

            <div className="bg-slate-100 p-2 rounded border border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Official Batch Identification (Batch ID)
              </span>
              <p className="font-mono font-black text-sm text-brand-dark tracking-wider">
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
          <div className="col-span-5 flex flex-col items-center justify-center p-2 border-l border-slate-200">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR code for ${batch.batchId}`}
                className="w-36 h-36 border border-slate-300 rounded-md p-1 shadow-sm"
              />
            ) : (
              <div className="w-36 h-36 bg-slate-100 flex items-center justify-center text-xs text-slate-400">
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
        <div className="border-t-2 border-slate-800 pt-2 flex items-center justify-between text-[9px] text-slate-600">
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
