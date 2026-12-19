import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getDownloadURL, ref } from 'firebase/storage';
import { storage } from '../../lib/firebase';
import StatusBadge from './StatusBadge';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ScreenshotViewerModal({
  payment,
  isOpen,
  onClose,
  onApprove,
  onReject,
}) {
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(1);
  const [adminNote, setAdminNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !payment?.screenshotPath) {
      setImageUrl('');
      setError('');
      setZoom(1);
      setAdminNote('');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');
    setZoom(1);

    getDownloadURL(ref(storage, payment.screenshotPath))
      .then((url) => {
        if (!cancelled) {
          setImageUrl(url);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err?.message || 'Unable to load private screenshot. Check admin permissions.'
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, payment?.screenshotPath]);

  if (!isOpen || !payment) return null;

  const handleDownload = async () => {
    if (!imageUrl) return;
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${payment.orderId || 'payment'}-${payment.utr || 'screenshot'}.webp`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(imageUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDecision = async (decision) => {
    setActionLoading(true);
    try {
      if (decision === 'APPROVED' && onApprove) {
        await onApprove(payment.paymentId || payment.id, adminNote);
      } else if (decision === 'REJECTED' && onReject) {
        await onReject(payment.paymentId || payment.id, adminNote);
      }
      onClose();
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-[#E5E2DC] max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E2DC] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#090909]">
                Payment Verification — {payment.orderId}
              </h3>
              <p className="text-xs text-[#666666]">
                {payment.customerName} · UTR:{' '}
                <span className="font-mono-meta font-bold text-[#090909]">
                  {payment.utr}
                </span>
              </p>
            </div>
            <StatusBadge status={payment.status || 'VERIFICATION_PENDING'} />
          </div>

          <button
            onClick={onClose}
            aria-label="Close screenshot viewer"
            className="p-2 rounded-xl hover:bg-[#F4F2EE] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Zoomable Image Viewport */}
          <div className="lg:col-span-7 bg-[#090909] flex flex-col">
            <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-white text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  title="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono-meta text-[11px] px-2">{zoom}x</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)))}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  title="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                  title="Reset zoom"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {imageUrl && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#FF3193] transition-colors cursor-pointer font-mono-meta text-[10px] uppercase"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              )}
            </div>

            <div className="flex-1 min-h-[340px] max-h-[540px] overflow-auto flex items-center justify-center p-4">
              {loading && (
                <div className="flex flex-col items-center gap-2 text-white/70">
                  <Loader2 className="w-6 h-6 animate-spin text-[#FF3193]" />
                  <span className="text-xs font-mono-meta uppercase">
                    Loading secure screenshot...
                  </span>
                </div>
              )}

              {error && !loading && (
                <div className="text-center text-rose-300 text-xs max-w-xs space-y-2">
                  <XCircle className="w-7 h-7 mx-auto text-rose-400" />
                  <p>{error}</p>
                </div>
              )}

              {imageUrl && !loading && !error && (
                <img
                  src={imageUrl}
                  alt={`Payment screenshot for ${payment.orderId}`}
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'center center',
                  }}
                  className="max-w-full max-h-[480px] object-contain rounded-lg transition-transform duration-150"
                />
              )}
            </div>
          </div>

          {/* Right: Metadata, Audit History & Verification Actions */}
          <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5 bg-[#F4F2EE]/40">
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-[#E5E2DC] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#666666]">Amount</span>
                  <span className="font-bold text-sm text-[#090909]">
                    ₹{Number(payment.amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">UTR Reference</span>
                  <span className="font-mono-meta font-bold text-[#090909]">
                    {payment.utr}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">Uploaded</span>
                  <span className="text-[#090909]">
                    {(payment.screenshotUploadedAt || '').slice(0, 10) || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">Original / Compressed</span>
                  <span className="font-mono-meta text-[11px] text-[#090909]">
                    {formatBytes(payment.screenshotOriginalSize)} →{' '}
                    {formatBytes(payment.screenshotCompressedSize)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">Format</span>
                  <span className="font-mono-meta text-[11px] uppercase">
                    {payment.screenshotMimeType || 'image/webp'}
                  </span>
                </div>
              </div>

              {/* Audit History */}
              {Array.isArray(payment.auditHistory) && payment.auditHistory.length > 0 && (
                <div className="bg-white rounded-xl border border-[#E5E2DC] p-4 space-y-2">
                  <p className="font-mono-meta text-[10px] uppercase text-[#999999] font-bold">
                    Audit History
                  </p>
                  <div className="space-y-2 max-h-36 overflow-y-auto text-[11px]">
                    {payment.auditHistory.map((entry, idx) => (
                      <div key={idx} className="border-l-2 border-[#FF3193] pl-2.5">
                        <p className="font-semibold text-[#090909]">
                          {entry.action} · {entry.by}
                        </p>
                        <p className="text-[#666666]">{entry.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {payment.status === 'VERIFICATION_PENDING' && (onApprove || onReject) && (
              <div className="space-y-3 pt-3 border-t border-[#E5E2DC]">
                <input
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Optional verification note (e.g. UTR matched in GPay)"
                  className="w-full bg-white border border-[#E5E2DC] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#FF3193]"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleDecision('REJECTED')}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleDecision('APPROVED')}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Payment</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
