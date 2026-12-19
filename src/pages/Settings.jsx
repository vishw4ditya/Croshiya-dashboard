import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import ImageUploader from '../components/common/ImageUploader';

export default function Settings() {
  const { settings, setSettings } = useStore();
  const { adminProfile, user, updateAdminProfile } = useAuth();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  useEffect(() => {
    setForm({
      ...settings,
      adminProfile: {
        ...settings.adminProfile,
        name: adminProfile?.name || user?.displayName || settings.adminProfile.name,
        email: adminProfile?.email || user?.email || settings.adminProfile.email,
        avatar: adminProfile?.avatar || settings.adminProfile.avatar,
      },
    });
  }, [settings, adminProfile, user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveStatus(null);
    try {
      const storeOk = await setSettings(form);
      const profileRes = await updateAdminProfile({
        name: form.adminProfile.name,
        email: form.adminProfile.email,
        avatar: form.adminProfile.avatar,
      });

      if (storeOk && profileRes?.ok) {
        setSaveStatus({
          type: 'success',
          message: 'All store & admin settings saved to Firebase Firestore.',
        });
      } else {
        setSaveStatus({
          type: 'error',
          message:
            profileRes?.error ||
            'Firebase rejected the write (permission-denied). Make sure firestore.rules is published and your users/{uid} doc has role: "admin".',
        });
      }
    } catch (err) {
      setSaveStatus({
        type: 'error',
        message: err?.message || 'Failed to save settings to Firebase.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">Settings</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Configure store identity, shipping rules, notifications, and admin profile
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {saveStatus && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium ${
            saveStatus.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {saveStatus.message}
        </div>
      )}

      {/* Store Info */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#090909]">Store Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Store Name</label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Phone Number</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Studio Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#090909] mb-1">
              Store Description
            </label>
            <textarea
              rows={2}
              value={form.storeDescription}
              onChange={(e) => setForm({ ...form, storeDescription: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
        </div>
      </div>

      {/* Preferences & Shipping */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#090909]">Store Preferences</h3>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm bg-white"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Time Zone</label>
            <input
              type="text"
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Date Format</label>
            <select
              value={form.dateFormat}
              onChange={(e) => setForm({ ...form, dateFormat: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm bg-white"
            >
              <option value="DD MMM YYYY">DD MMM YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#090909]">Shipping Settings</h3>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">
              Standard Shipping Charge (₹)
            </label>
            <input
              type="number"
              value={form.shippingCharge}
              onChange={(e) => setForm({ ...form, shippingCharge: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">
              Free Shipping Threshold (₹)
            </label>
            <input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">
              Estimated Delivery Window
            </label>
            <input
              type="text"
              value={form.estimatedDelivery}
              onChange={(e) => setForm({ ...form, estimatedDelivery: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3">
        <h3 className="font-display text-base font-bold text-[#090909]">Notifications</h3>
        {[
          { key: 'newOrder', label: 'New Order Notifications' },
          { key: 'lowStock', label: 'Low Stock Alerts' },
          { key: 'customOrder', label: 'Custom Order Request Notifications' },
          { key: 'customerReview', label: 'Customer Review Notifications' },
        ].map((item) => (
          <label key={item.key} className="flex items-center justify-between py-1.5 cursor-pointer">
            <span className="text-xs font-medium text-[#444444]">{item.label}</span>
            <input
              type="checkbox"
              checked={form.notifications[item.key]}
              onChange={(e) =>
                setForm({
                  ...form,
                  notifications: { ...form.notifications, [item.key]: e.target.checked },
                })
              }
              className="w-4 h-4 accent-[#FF3193] cursor-pointer"
            />
          </label>
        ))}
      </div>

      {/* Admin Profile */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#090909]">Admin Profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Admin Name</label>
            <input
              type="text"
              value={form.adminProfile.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  adminProfile: { ...form.adminProfile, name: e.target.value },
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Admin Email</label>
            <input
              type="email"
              value={form.adminProfile.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  adminProfile: { ...form.adminProfile, email: e.target.value },
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
        </div>
        <ImageUploader
          label="Profile Avatar"
          value={form.adminProfile.avatar}
          onChange={(val) =>
            setForm({
              ...form,
              adminProfile: { ...form.adminProfile, avatar: val },
            })
          }
        />
      </div>
    </form>
  );
}
