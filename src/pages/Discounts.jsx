import { useState } from 'react';
import { Plus, Tag, Trash2, Power } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';

export default function Discounts() {
  const { discounts, addDiscount, toggleDiscount, deleteDiscount } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState('Active');

  const [form, setForm] = useState({
    code: '',
    title: '',
    type: 'Percentage',
    value: 15,
    minOrder: 1499,
    startDate: '2026-12-19',
    expiryDate: '2027-01-31',
    usageLimit: 100,
    active: true,
  });

  const getOfferCategory = (d) => {
    const today = '2026-12-19';
    if (!d.active || d.expiryDate < today) return 'Expired';
    if (d.startDate > today) return 'Upcoming';
    return 'Active';
  };

  const filtered = discounts.filter((d) => getOfferCategory(d) === tab);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    addDiscount({
      ...form,
      code: form.code.toUpperCase(),
      value: Number(form.value),
      minOrder: Number(form.minOrder),
      usageLimit: Number(form.usageLimit),
    });
    setModalOpen(false);
    setForm({
      code: '',
      title: '',
      type: 'Percentage',
      value: 15,
      minOrder: 1499,
      startDate: '2026-12-19',
      expiryDate: '2027-01-31',
      usageLimit: 100,
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">Discounts & Offers</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Create coupon codes, bundle offers, and free shipping promotions
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Offer
        </button>
      </div>

      {/* Tabs */}
      <div className="inline-flex bg-white p-1 rounded-xl border border-[#E5E2DC]">
        {['Active', 'Upcoming', 'Expired'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === t ? 'bg-[#090909] text-white' : 'text-[#666666] hover:text-[#090909]'
            }`}
          >
            {t} Offers
          </button>
        ))}
      </div>

      {/* Offer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-[#E5E2DC] p-10 text-center text-xs text-[#666666]">
            No {tab.toLowerCase()} offers right now.
          </div>
        ) : (
          filtered.map((offer) => {
            const statusLabel = getOfferCategory(offer);
            return (
              <div
                key={offer.id}
                className="bg-white rounded-2xl border border-[#E5E2DC] p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F8C9DC]/50 text-[#090909] font-mono-meta text-xs font-bold">
                      <Tag className="w-3.5 h-3.5 text-[#FF3193]" /> {offer.code}
                    </span>
                    <StatusBadge status={statusLabel} />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#090909] mt-3">
                    {offer.title || offer.type}
                  </h3>
                  <p className="text-xs text-[#666666] mt-1">
                    {offer.type === 'Free Shipping'
                      ? 'Free shipping'
                      : offer.type === 'Fixed Amount'
                      ? `Flat ₹${offer.value} off`
                      : `${offer.value}% off`}{' '}
                    on orders above ₹{offer.minOrder.toLocaleString('en-IN')}
                  </p>
                </div>

                {/* Storefront Preview Banner */}
                <div className="p-3 rounded-xl bg-[#090909] text-white text-[11px] flex items-center justify-between">
                  <span className="font-mono-meta uppercase">Storefront Pill:</span>
                  <span className="text-[#FF3193] font-bold">USE CODE {offer.code}</span>
                </div>

                <div className="pt-3 border-t border-[#E5E2DC] flex items-center justify-between text-xs">
                  <span className="text-[#666666]">
                    Used {offer.usedCount}/{offer.usageLimit}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleDiscount(offer.id)}
                      className="p-1.5 rounded-lg border border-[#E5E2DC] hover:bg-[#F4F2EE] cursor-pointer"
                      title={offer.active ? 'Disable' : 'Enable'}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteDiscount(offer.id)}
                      className="p-1.5 rounded-lg border border-[#E5E2DC] text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Offer Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Discount / Offer"
        subtitle="Configure coupon rules and preview storefront badge"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Coupon Code *</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="KNOTE20"
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs font-mono-meta uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Discount Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs bg-white"
              >
                <option value="Percentage">Percentage Discount</option>
                <option value="Fixed Amount">Fixed Amount Discount</option>
                <option value="Bundle Offer">Bundle Offer</option>
                <option value="Free Shipping">Free Shipping</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Offer Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Weekend Crochet Flash Sale"
              className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Value</label>
              <input
                type="number"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Min Order (₹)</label>
              <input
                type="number"
                value={form.minOrder}
                onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Usage Limit</label>
              <input
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Expiry Date</label>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E2DC] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FF3193] text-white text-xs font-semibold cursor-pointer"
            >
              Create Offer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
