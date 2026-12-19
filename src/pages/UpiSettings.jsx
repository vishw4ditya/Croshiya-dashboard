import { useEffect, useState } from 'react';
import { QrCode, Save, Copy, Check, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ImageUploader from '../components/common/ImageUploader';

export default function UpiSettings() {
  const { upiSettings, saveUpiSettings } = useStore();

  const [form, setForm] = useState(upiSettings);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setForm(upiSettings);
  }, [upiSettings]);

  const validate = () => {
    const errs = {};
    if (!form.merchantName?.trim()) errs.merchantName = 'Merchant / Business Name is required.';
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test((form.upiId || '').trim())) {
      errs.upiId = 'Enter a valid UPI ID / VPA (e.g. knote.studio@okicici).';
    }
    if (form.enabled && !form.qrCodeUrl) {
      errs.qrCodeUrl = 'Upload a UPI QR code image when Manual UPI is enabled.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    await saveUpiSettings({
      ...form,
      merchantName: form.merchantName.trim(),
      upiId: form.upiId.trim(),
      instructions: form.instructions.trim(),
    });
    setSaving(false);
  };

  const handleCopy = () => {
    if (!form.upiId) return;
    navigator.clipboard.writeText(form.upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">Manual UPI Settings</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Configure your merchant UPI ID, QR code, and customer checkout instructions
          </p>
        </div>
        {upiSettings.updatedAt && (
          <span className="text-[11px] font-mono-meta text-[#666666]">
            Last updated by {upiSettings.updatedBy || 'Admin'} on{' '}
            {new Date(upiSettings.updatedAt).toLocaleDateString('en-IN')}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-3 bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-5"
        >
          <div className="flex items-center justify-between p-4 rounded-xl bg-[#F4F2EE] border border-[#E5E2DC]">
            <div>
              <p className="text-xs font-bold text-[#090909]">Enable Manual UPI Payment</p>
              <p className="text-[11px] text-[#666666]">
                Show UPI QR & UTR verification option on the customer storefront
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, enabled: !prev.enabled }))}
              className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                form.enabled ? 'bg-[#FF3193]' : 'bg-[#D6D3CD]'
              }`}
              aria-label="Toggle Manual UPI Payment"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  form.enabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">
              Merchant / Business Name *
            </label>
            <input
              type="text"
              value={form.merchantName}
              onChange={(e) => {
                setForm({ ...form, merchantName: e.target.value });
                if (errors.merchantName) setErrors({ ...errors, merchantName: '' });
              }}
              placeholder="KNOTÉ Studio"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
            />
            {errors.merchantName && (
              <p className="text-[11px] text-rose-600 mt-1">{errors.merchantName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">
              UPI ID / VPA *
            </label>
            <input
              type="text"
              value={form.upiId}
              onChange={(e) => {
                setForm({ ...form, upiId: e.target.value });
                if (errors.upiId) setErrors({ ...errors, upiId: '' });
              }}
              placeholder="knote.studio@okicici"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm font-mono-meta focus:outline-none focus:border-[#FF3193]"
            />
            {errors.upiId && <p className="text-[11px] text-rose-600 mt-1">{errors.upiId}</p>}
          </div>

          <div>
            <ImageUploader
              label="UPI QR Code Image *"
              value={form.qrCodeUrl}
              onChange={(val) => {
                setForm({ ...form, qrCodeUrl: val });
                if (errors.qrCodeUrl) setErrors({ ...errors, qrCodeUrl: '' });
              }}
            />
            {errors.qrCodeUrl && (
              <p className="text-[11px] text-rose-600 mt-1">{errors.qrCodeUrl}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">
              Customer Payment Instructions
            </label>
            <textarea
              rows={3}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              placeholder="Explain how customers should pay and upload their UTR screenshot..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-xs focus:outline-none focus:border-[#FF3193]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save UPI Settings'}
          </button>
        </form>

        {/* Live Storefront Preview */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono-meta uppercase text-[#999999]">
              Customer Checkout Preview
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                form.enabled
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {form.enabled ? 'ACTIVE' : 'DISABLED'}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F4F2EE] border border-[#E5E2DC] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2447E8]" />
                <span className="font-display text-sm font-bold text-[#090909]">
                  {form.merchantName || 'Merchant Name'}
                </span>
              </div>
              <span className="text-[11px] font-mono-meta font-bold text-[#FF3193]">
                UPI PAY
              </span>
            </div>

            <div className="bg-white rounded-xl p-4 border border-[#E5E2DC] flex flex-col items-center justify-center min-h-[190px]">
              {form.qrCodeUrl ? (
                <img
                  src={form.qrCodeUrl}
                  alt="Merchant UPI QR"
                  className="w-44 h-44 object-contain rounded-lg"
                />
              ) : (
                <div className="text-center space-y-2 text-[#999999]">
                  <QrCode className="w-12 h-12 mx-auto opacity-50" />
                  <p className="text-[11px]">Upload your UPI QR code to preview</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#E5E2DC]">
              <span className="font-mono-meta text-xs font-bold text-[#090909] truncate">
                {form.upiId || 'upi@bank'}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2447E8] hover:underline shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <p className="text-[11px] text-[#555555] leading-relaxed">
              {form.instructions || 'No instructions set.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
