import { useState } from 'react';
import { Plus, Edit3, Trash2, Power } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Modal from '../components/common/Modal';
import StatusBadge from '../components/common/StatusBadge';
import ImageUploader from '../components/common/ImageUploader';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function Categories() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    image: '/images/cobalt-tote.jpg',
    status: 'Active',
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', image: '/images/cobalt-tote.jpg', status: 'Active' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      status: cat.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateCategory(editing.id, form);
    } else {
      addCategory(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">Product Categories</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Organize crochet collections across bags, clothing, flowers, and plushies
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.name).length;
          return (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden flex flex-col"
            >
              <div className="relative h-44 bg-[#F4F2EE]">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 right-3">
                  <StatusBadge status={cat.status} />
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#090909]">{cat.name}</h3>
                    <span className="text-[11px] font-mono-meta text-[#2447E8] font-bold">
                      {count} items
                    </span>
                  </div>
                  <p className="text-xs text-[#666666] mt-1.5 leading-relaxed">{cat.description}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-[#E5E2DC]">
                  <button
                    onClick={() =>
                      updateCategory(cat.id, {
                        status: cat.status === 'Active' ? 'Inactive' : 'Active',
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555555] hover:text-[#090909] cursor-pointer"
                  >
                    <Power className="w-3.5 h-3.5" />
                    {cat.status === 'Active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEdit(cat)}
                      className="p-1.5 rounded-lg border border-[#E5E2DC] hover:border-[#2447E8] hover:text-[#2447E8] cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(cat)}
                      className="p-1.5 rounded-lg border border-[#E5E2DC] hover:border-rose-500 hover:text-rose-600 cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Create Category'}
        subtitle="Set category thumbnail, name, and storefront visibility"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Category Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Crochet Home Decor"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
            />
          </div>

          <ImageUploader
            label="Category Image"
            value={form.image}
            onChange={(val) => setForm({ ...form, image: val })}
          />

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E2DC] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FF3193] text-white text-xs font-semibold hover:bg-[#e0247f] cursor-pointer"
            >
              {editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteCategory(deleteTarget.id)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Products in this category will remain in your catalog.`}
      />
    </div>
  );
}
