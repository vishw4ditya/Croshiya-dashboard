import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import ImageUploader from '../common/ImageUploader';

export default function ProductForm({ initialData, mode = 'create' }) {
  const { categories, addProduct, updateProduct } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: initialData?.name ?? '',
    shortDescription: initialData?.shortDescription ?? '',
    description: initialData?.description ?? '',
    sku: initialData?.sku ?? `KNT-${Math.floor(100 + Math.random() * 900)}`,
    category: initialData?.category ?? 'Crochet Bags',
    subcategory: initialData?.subcategory ?? 'Tote Bags',
    image: initialData?.image ?? '/images/cobalt-tote.jpg',
    gallery: initialData?.gallery ?? ['/images/cobalt-tote.jpg'],
    price: initialData?.price ?? '',
    salePrice: initialData?.salePrice ?? '',
    costPrice: initialData?.costPrice ?? '',
    discountPercent: initialData?.discountPercent ?? 0,
    stock: initialData?.stock ?? 10,
    lowStockThreshold: initialData?.lowStockThreshold ?? 4,
    colour: initialData?.colour ?? 'Hot Pink / Chalk',
    size: initialData?.size ?? 'One Size',
    weight: initialData?.weight ?? '350g',
    material: initialData?.material ?? '100% Combed Cotton Yarn',
    handmadeTime: initialData?.handmadeTime ?? '10 Hours',
    status: initialData?.status ?? 'Active',
    featured: initialData?.featured ?? false,
    bestSeller: initialData?.bestSeller ?? false,
    newArrival: initialData?.newArrival ?? true,
  });

  const [errors, setErrors] = useState({});

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.sku.trim()) errs.sku = 'SKU is required';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Valid regular price required';
    if (!form.image) errs.image = 'Main product image is required';
    if (Number(form.stock) < 0) errs.stock = 'Stock cannot be negative';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (publishStatus) => {
    if (!validate()) return;
    const payload = {
      ...form,
      price: Number(form.price),
      salePrice: Number(form.salePrice || form.price),
      costPrice: Number(form.costPrice || 0),
      discountPercent: Number(form.discountPercent || 0),
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold || 4),
      status: publishStatus,
    };

    if (mode === 'edit' && initialData) {
      updateProduct(initialData.id, payload);
    } else {
      addProduct(payload);
    }
    navigate('/products');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#555555] hover:text-[#090909] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#090909]">Basic Information</h3>

            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Product Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g., Blush Granny Square Tote"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
              />
              {errors.name && <p className="text-[11px] text-rose-600 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Short Description</label>
              <input
                type="text"
                value={form.shortDescription}
                onChange={(e) => setField('shortDescription', e.target.value)}
                placeholder="One-line summary for product cards"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Full Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Describe stitch pattern, yarn feel, dimensions, and care..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">SKU *</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setField('sku', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm font-mono-meta focus:outline-none focus:border-[#FF3193]"
                />
                {errors.sku && <p className="text-[11px] text-rose-600 mt-1">{errors.sku}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setField('category', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm bg-white focus:outline-none focus:border-[#FF3193]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">Subcategory</label>
                <input
                  type="text"
                  value={form.subcategory}
                  onChange={(e) => setField('subcategory', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
                />
              </div>
            </div>
          </div>

          {/* Media */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-5">
            <h3 className="font-display text-base font-bold text-[#090909]">Product Media</h3>
            <ImageUploader
              label="Main Product Image *"
              value={form.image}
              onChange={(val) => setField('image', val)}
            />
            {errors.image && <p className="text-[11px] text-rose-600">{errors.image}</p>}

            <ImageUploader
              label="Gallery Views (Front, Back, Close-up Texture)"
              multiple
              values={form.gallery}
              onChangeMultiple={(vals) => setField('gallery', vals)}
            />
          </div>

          {/* Variants */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#090909]">
              Crochet Specifications & Variants
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">Colour</label>
                <input
                  type="text"
                  value={form.colour}
                  onChange={(e) => setField('colour', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">Size</label>
                <input
                  type="text"
                  value={form.size}
                  onChange={(e) => setField('size', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">Weight</label>
                <input
                  type="text"
                  value={form.weight}
                  onChange={(e) => setField('weight', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">Handmade Time</label>
                <input
                  type="text"
                  value={form.handmadeTime}
                  onChange={(e) => setField('handmadeTime', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#090909] mb-1">Yarn / Material</label>
                <input
                  type="text"
                  value={form.material}
                  onChange={(e) => setField('material', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Pricing */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#090909]">Pricing (INR)</h3>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Regular Price (₹) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
              />
              {errors.price && <p className="text-[11px] text-rose-600 mt-1">{errors.price}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Sale Price (₹)</label>
              <input
                type="number"
                value={form.salePrice}
                onChange={(e) => setField('salePrice', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">Cost Price (₹)</label>
                <input
                  type="number"
                  value={form.costPrice}
                  onChange={(e) => setField('costPrice', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#090909] mb-1">Discount (%)</label>
                <input
                  type="number"
                  value={form.discountPercent}
                  onChange={(e) => setField('discountPercent', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
                />
              </div>
            </div>
          </div>

          {/* Inventory */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#090909]">Inventory</h3>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Stock Quantity *</label>
              <input
                type="number"
                value={form.stock}
                onChange={(e) => setField('stock', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
              />
              {errors.stock && <p className="text-[11px] text-rose-600 mt-1">{errors.stock}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#090909] mb-1">Low Stock Threshold</label>
              <input
                type="number"
                value={form.lowStockThreshold}
                onChange={(e) => setField('lowStockThreshold', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E2DC] text-sm"
              />
            </div>
          </div>

          {/* Visibility */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#090909]">Visibility</h3>
            {[
              { key: 'featured', label: 'Featured Product' },
              { key: 'bestSeller', label: 'Best Seller' },
              { key: 'newArrival', label: 'New Arrival' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between py-1.5 cursor-pointer">
                <span className="text-xs font-medium text-[#444444]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={form[item.key]}
                  onChange={(e) => setField(item.key, e.target.checked)}
                  className="w-4 h-4 accent-[#FF3193] cursor-pointer"
                />
              </label>
            ))}
          </div>

          {/* Actions */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-2.5">
            <button
              type="button"
              onClick={() => handleSubmit('Active')}
              className="w-full py-2.5 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] text-white text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer"
            >
              PUBLISH PRODUCT
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('Draft')}
              className="w-full py-2.5 rounded-xl bg-[#090909] hover:bg-[#2447E8] text-white text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer"
            >
              SAVE AS DRAFT
            </button>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="w-full py-2.5 rounded-xl border border-[#E5E2DC] text-[#090909] hover:bg-[#F4F2EE] text-xs font-bold tracking-wide uppercase transition-colors cursor-pointer"
            >
              CANCEL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
