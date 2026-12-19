import { useState } from 'react';
import { ArrowUp, ArrowDown, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ImageUploader from '../components/common/ImageUploader';
import Modal from '../components/common/Modal';

export default function WebsiteContent() {
  const { websiteContent, setWebsiteContent, products, addToast } = useStore();
  const [bannerModal, setBannerModal] = useState(false);
  const [newBanner, setNewBanner] = useState({
    heading: '',
    ctaText: 'SHOP NOW',
    image: '/images/cobalt-tote.jpg',
    visible: true,
  });

  const updateHero = (key, value) => {
    setWebsiteContent((prev) => ({
      ...prev,
      hero: { ...prev.hero, [key]: value },
    }));
  };

  const moveSection = (index, dir) => {
    const next = [...websiteContent.sections];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setWebsiteContent((prev) => ({ ...prev, sections: next }));
    addToast('Homepage section order updated');
  };

  const toggleSection = (id) => {
    setWebsiteContent((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)),
    }));
    addToast('Section visibility updated');
  };

  const handleAddBanner = (e) => {
    e.preventDefault();
    if (!newBanner.heading.trim()) return;
    setWebsiteContent((prev) => ({
      ...prev,
      banners: [{ ...newBanner, id: `ban-${Date.now()}` }, ...prev.banners],
    }));
    setBannerModal(false);
    setNewBanner({ heading: '', ctaText: 'SHOP NOW', image: '/images/cobalt-tote.jpg', visible: true });
    addToast('Promotional banner added');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">
            Website Content Management
          </h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Customize KNOTÉ storefront hero, homepage sections, and promotional banners
          </p>
        </div>
        <button
          onClick={() => addToast('Storefront content changes published')}
          className="px-4 py-2.5 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] text-white text-xs font-semibold cursor-pointer"
        >
          Publish Storefront Changes
        </button>
      </div>

      {/* Hero Section + Live Storefront Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#090909]">Hero Section</h3>

          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Hero Heading</label>
            <input
              type="text"
              value={websiteContent.hero.heading}
              onChange={(e) => updateHero('heading', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm font-display font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Subtitle</label>
            <textarea
              rows={2}
              value={websiteContent.hero.subtitle}
              onChange={(e) => updateHero('subtitle', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">CTA Text</label>
              <input
                type="text"
                value={websiteContent.hero.ctaText}
                onChange={(e) => updateHero('ctaText', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs font-mono-meta"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">
                Featured Product
              </label>
              <select
                value={websiteContent.hero.featuredProduct}
                onChange={(e) => updateHero('featuredProduct', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs bg-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ImageUploader
            label="Hero Background Image"
            value={websiteContent.hero.backgroundImage}
            onChange={(val) => updateHero('backgroundImage', val)}
          />
        </div>

        {/* Storefront Style Preview */}
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono-meta uppercase text-[#999999]">
              Live Storefront Hero Preview
            </span>
            <span className="text-[11px] font-mono-meta text-[#FF3193] font-bold">KNOTÉ</span>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-[#FF3193] text-white min-h-[280px] flex items-end p-6">
            <img
              src={websiteContent.hero.backgroundImage}
              alt="Hero Preview"
              className="absolute inset-0 w-full h-full object-cover opacity-55 mix-blend-multiply"
            />
            <div className="relative z-10 max-w-md space-y-2.5">
              <span className="inline-block text-[10px] font-mono-meta uppercase px-2.5 py-0.5 rounded-full bg-white text-[#090909] font-bold">
                FEATURED: {websiteContent.hero.featuredProduct}
              </span>
              <h4 className="font-display text-2xl font-bold leading-tight">
                {websiteContent.hero.heading}
              </h4>
              <p className="text-xs text-white/90 leading-relaxed">
                {websiteContent.hero.subtitle}
              </p>
              <span className="inline-block mt-2 px-5 py-2 rounded-full bg-[#090909] text-white font-mono-meta text-[11px] uppercase tracking-wider">
                {websiteContent.hero.ctaText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Homepage Sections */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#090909]">Homepage Sections</h3>
          <p className="text-xs text-[#666666]">Reorder or toggle storefront sections</p>
        </div>

        <div className="divide-y divide-[#E5E2DC]">
          {websiteContent.sections.map((sec, idx) => (
            <div key={sec.id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#090909]">{sec.name}</p>
                <p className="text-[11px] text-[#666666]">{sec.subtitle}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg border border-[#E5E2DC] disabled:opacity-35 hover:bg-[#F4F2EE] cursor-pointer"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === websiteContent.sections.length - 1}
                  className="p-1.5 rounded-lg border border-[#E5E2DC] disabled:opacity-35 hover:bg-[#F4F2EE] cursor-pointer"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => toggleSection(sec.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    sec.visible
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-[#E5E2DC] text-[#666666]'
                  }`}
                >
                  {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {sec.visible ? 'Visible' : 'Hidden'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Promotional Banners */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#090909]">Promotional Banners</h3>
            <p className="text-xs text-[#666666]">Manage collection & seasonal drop banners</p>
          </div>
          <button
            onClick={() => setBannerModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#090909] hover:bg-[#2447E8] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Banner
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {websiteContent.banners.map((ban) => (
            <div
              key={ban.id}
              className="rounded-xl border border-[#E5E2DC] overflow-hidden flex items-center gap-4 p-3 bg-[#F4F2EE]/40"
            >
              <img
                src={ban.image}
                alt={ban.heading}
                className="w-20 h-20 rounded-lg object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-display text-sm font-bold text-[#090909] truncate">
                  {ban.heading}
                </p>
                <p className="text-[11px] font-mono-meta text-[#FF3193] mt-0.5">{ban.ctaText}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() =>
                      setWebsiteContent((prev) => ({
                        ...prev,
                        banners: prev.banners.map((b) =>
                          b.id === ban.id ? { ...b, visible: !b.visible } : b
                        ),
                      }))
                    }
                    className="text-[11px] font-medium text-[#2447E8] hover:underline cursor-pointer"
                  >
                    {ban.visible ? 'Hide' : 'Show'}
                  </button>
                  <button
                    onClick={() =>
                      setWebsiteContent((prev) => ({
                        ...prev,
                        banners: prev.banners.filter((b) => b.id !== ban.id),
                      }))
                    }
                    className="text-[11px] font-medium text-rose-600 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={bannerModal} onClose={() => setBannerModal(false)} title="Add Storefront Banner">
        <form onSubmit={handleAddBanner} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Banner Heading *</label>
            <input
              type="text"
              required
              value={newBanner.heading}
              onChange={(e) => setNewBanner({ ...newBanner, heading: e.target.value })}
              placeholder="NEW DROP: HANDMADE TOTES"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">CTA Label</label>
            <input
              type="text"
              value={newBanner.ctaText}
              onChange={(e) => setNewBanner({ ...newBanner, ctaText: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <ImageUploader
            label="Banner Image"
            value={newBanner.image}
            onChange={(val) => setNewBanner({ ...newBanner, image: val })}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBannerModal(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E2DC] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FF3193] text-white text-xs font-semibold cursor-pointer"
            >
              Add Banner
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
