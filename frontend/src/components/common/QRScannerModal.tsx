import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, AlertCircle, Upload, Search, CheckCircle, RefreshCw } from 'lucide-react';
import { useData } from '../../context/DataContext';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (batchId: string) => void;
  title?: string;
  subtitle?: string;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  title = 'Scan Batch QR Code',
  subtitle = 'Point your device camera at the Vanguard product QR code label'
}) => {
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<'camera' | 'manual' | 'upload'>('camera');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { batches } = useData();

  const parseBatchIdFromText = (text: string): string => {
    const trimmed = text.trim();
    // If it's a URL like https://vanfert.pk/trace/VAN-UREA-2026-001 or localhost:3000/trace/VAN-UREA-2026-001
    if (trimmed.includes('/trace/')) {
      const parts = trimmed.split('/trace/');
      return decodeURIComponent(parts[parts.length - 1]).trim().toUpperCase();
    }
    return trimmed.toUpperCase();
  };

  const handleSuccessfulCode = (rawText: string) => {
    const batchId = parseBatchIdFromText(rawText);
    stopCamera();
    onScanSuccess(batchId);
    onClose();
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('qr-reader-container');
      }

      const devices = await Html5Qrcode.getCameras();
      if (!devices || devices.length === 0) {
        setCameraError('No camera found on this device. Use manual input or upload an image.');
        setActiveTab('manual');
        return;
      }

      // Prefer back camera for mobile
      const cameraId = devices[devices.length - 1].id;

      await scannerRef.current.start(
        cameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          handleSuccessfulCode(decodedText);
        },
        () => {
          // Frame parse error, safe to ignore
        }
      );
      setIsScanning(true);
    } catch (err: any) {
      console.warn('Camera scan initialization failed:', err);
      setCameraError(err.message || 'Camera permission denied or camera already in use.');
      setActiveTab('manual');
    }
  };

  const stopCamera = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch (err) {
        console.error('Error stopping QR scanner:', err);
      }
    }
    setIsScanning(false);
  };

  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      const timer = setTimeout(() => {
        startCamera();
      }, 200);
      return () => {
        clearTimeout(timer);
        stopCamera();
      };
    } else {
      stopCamera();
    }
  }, [isOpen, activeTab]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const html5QrCode = new Html5Qrcode('qr-file-reader-dummy');
      const decodedText = await html5QrCode.scanFile(file, true);
      handleSuccessfulCode(decodedText);
    } catch (err: any) {
      alert('Could not detect a valid QR code in the uploaded image. Please try another image or enter the Batch ID manually.');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      handleSuccessfulCode(manualCode);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="bg-brand-dark px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-medium/50 flex items-center justify-center border border-white/20">
              <Camera className="w-5 h-5 text-brand-mint" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">{title}</h3>
              <p className="text-xs text-brand-mint/80">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab switchers */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'camera'
                ? 'border-brand text-brand bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Camera className="w-4 h-4" />
            Live Camera
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'manual'
                ? 'border-brand text-brand bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Search className="w-4 h-4" />
            Manual / Fallback
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'upload'
                ? 'border-brand text-brand bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Upload className="w-4 h-4" />
            Upload Image
          </button>
        </div>

        {/* Tab content */}
        <div className="p-6">
          {activeTab === 'camera' && (
            <div className="flex flex-col items-center">
              <div
                id="qr-reader-container"
                className="w-full max-w-[320px] aspect-square rounded-xl overflow-hidden bg-slate-900 border-2 border-brand-medium flex items-center justify-center shadow-inner relative"
              >
                {!isScanning && (
                  <div className="text-center p-4 text-slate-400">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-brand-emerald" />
                    <p className="text-sm font-medium">Requesting camera access...</p>
                  </div>
                )}
              </div>

              {cameraError && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Camera Access Note:</p>
                    <p>{cameraError}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('manual')}
                      className="mt-1 font-semibold underline text-brand"
                    >
                      Switch to manual code entry
                    </button>
                  </div>
                </div>
              )}

              <p className="mt-3 text-xs text-slate-500 text-center">
                Center the QR code inside the viewfinder. Detection is automatic.
              </p>
            </div>
          )}

          {activeTab === 'manual' && (
            <div>
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    Enter Batch ID or Traceability Code:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={manualCode}
                      onChange={(e) => setManualCode(e.target.value)}
                      placeholder="e.g. VAN-UREA-2026-001"
                      className="w-full pl-4 pr-10 py-3 border border-slate-300 rounded-xl font-mono text-sm uppercase focus:ring-2 focus:ring-brand focus:border-brand"
                      autoFocus
                    />
                    <Search className="w-5 h-5 text-slate-400 absolute right-3 top-3.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!manualCode.trim()}
                  className="w-full py-3 bg-brand hover:bg-brand-medium text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Lookup & Verify Batch
                </button>
              </form>

              {/* Quick Select from Active Batches */}
              <div className="mt-6 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Quick Select Active Batches (Demo):
                </p>
                <div className="flex flex-wrap gap-2">
                  {batches.map((b) => (
                    <button
                      key={b.batchId}
                      type="button"
                      onClick={() => handleSuccessfulCode(b.batchId)}
                      className="text-xs px-3 py-1.5 bg-slate-100 hover:bg-brand-mint text-slate-800 hover:text-brand-dark rounded-lg font-mono border border-slate-200 transition-colors"
                    >
                      {b.batchId}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="text-center py-4">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-brand rounded-2xl p-8 cursor-pointer bg-slate-50 hover:bg-brand-mint/10 transition-colors flex flex-col items-center justify-center"
              >
                <div className="w-14 h-14 rounded-full bg-brand/10 text-brand flex items-center justify-center mb-3">
                  <Upload className="w-7 h-7" />
                </div>
                <p className="font-semibold text-slate-800 text-sm">Click to upload QR code image</p>
                <p className="text-xs text-slate-500 mt-1">PNG, JPG, or WEBP label screenshots</p>
              </div>
              <div id="qr-file-reader-dummy" className="hidden"></div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <span>VAN Traceability Engine v1.0</span>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="text-slate-600 hover:text-slate-900 font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
