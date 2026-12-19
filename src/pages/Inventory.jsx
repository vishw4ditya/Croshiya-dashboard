import { useState } from 'react';
import { Plus, Minus, History, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import StatusBadge from '../components/common/StatusBadge';
import SearchBar from '../components/common/SearchBar';
import Modal from '../components/common/Modal';

export default function Inventory() {
  const { products, inventoryHistory, adjustStock } = useStore();
  const [search, setSearch] = useState('');
  const [adjustModal, setAdjustModal] = useState(null);
  const [delta, setDelta] = useState(5);
  const [reason, setReason] = useState('Studio restock batch');
  const [showHistory, setShowHistory] = useState(false);

  const getInventoryStatus = (p) => {
    if (p.stock === 0) return 'Out of Stock';
    if (p.stock <= p.lowStockThreshold) return 'Low Stock';
    return 'In Stock';
  };

  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const inStockCount = products.filter((p) => p.stock > p.lowStockThreshold).length;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outStockCount = products.filter((p) => p.stock === 0).length;

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
  });

  const handleAdjustSubmit = (e) => {
    e.preventDefault();
    if (!adjustModal) return;
    adjustStock(adjustModal.id, Number(delta), reason);
    setAdjustModal(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">Inventory Control</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Monitor handmade batch quantities, low stock thresholds, and adjustment logs
          </p>
        </div>
        <button
          onClick={() => setShowHistory(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#090909] hover:bg-[#2447E8] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <History className="w-4 h-4" /> Inventory History
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <p className="text-xs text-[#666666]">Total Units in Studio</p>
          <p className="font-display text-2xl font-bold text-[#090909] mt-1">{totalStock}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <p className="text-xs text-[#666666]">In Stock SKUs</p>
          <p className="font-display text-2xl font-bold text-emerald-600 mt-1">{inStockCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <p className="text-xs text-[#666666]">Low Stock SKUs</p>
          <p className="font-display text-2xl font-bold text-amber-600 mt-1">{lowStockCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <p className="text-xs text-[#666666]">Out of Stock SKUs</p>
          <p className="font-display text-2xl font-bold text-rose-600 mt-1">{outStockCount}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 space-y-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search product or SKU..."
          className="max-w-sm"
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[#E5E2DC] text-[11px] font-mono-meta uppercase text-[#999999]">
                <th className="py-3 pr-3 font-medium">Product</th>
                <th className="py-3 px-3 font-medium">SKU</th>
                <th className="py-3 px-3 font-medium">Current Stock</th>
                <th className="py-3 px-3 font-medium">Threshold</th>
                <th className="py-3 px-3 font-medium">Status</th>
                <th className="py-3 px-3 font-medium">Last Updated</th>
                <th className="py-3 pl-3 text-right font-medium">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]/60 text-xs">
              {filtered.map((p) => {
                const invStatus = getInventoryStatus(p);
                return (
                  <tr key={p.id} className="hover:bg-[#F4F2EE]/40">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover border border-[#E5E2DC]"
                        />
                        <span className="font-semibold text-[#090909]">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono-meta text-[#555555]">{p.sku}</td>
                    <td className="py-3.5 px-3 font-bold text-[#090909]">{p.stock} units</td>
                    <td className="py-3.5 px-3 text-[#666666]">{p.lowStockThreshold} units</td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={invStatus} />
                    </td>
                    <td className="py-3.5 px-3 text-[#666666]">{p.updatedAt}</td>
                    <td className="py-3.5 pl-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => adjustStock(p.id, -1, 'Manual decrement')}
                          className="p-1.5 rounded-lg border border-[#E5E2DC] hover:bg-[#F4F2EE] cursor-pointer"
                          title="Decrease 1"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => adjustStock(p.id, 1, 'Manual increment')}
                          className="p-1.5 rounded-lg border border-[#E5E2DC] hover:bg-[#F4F2EE] cursor-pointer"
                          title="Increase 1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setAdjustModal(p);
                            setDelta(5);
                            setReason('Studio restock batch');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F4F2EE] hover:bg-[#FF3193] hover:text-white text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3 h-3" /> Adjust
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjustment Modal */}
      <Modal
        isOpen={Boolean(adjustModal)}
        onClose={() => setAdjustModal(null)}
        title={`Adjust Stock — ${adjustModal?.name}`}
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">
              Quantity Change (use negative to deduct)
            </label>
            <input
              type="number"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Reason / Note</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E2DC] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdjustModal(null)}
              className="px-4 py-2 rounded-xl border border-[#E5E2DC] text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#FF3193] text-white text-xs font-semibold cursor-pointer"
            >
              Save Adjustment
            </button>
          </div>
        </form>
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title="Inventory Adjustment History"
        maxWidth="max-w-2xl"
      >
        <div className="divide-y divide-[#E5E2DC] max-h-96 overflow-y-auto">
          {inventoryHistory.map((h) => (
            <div key={h.id} className="py-3 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-semibold text-[#090909]">
                  {h.productName}{' '}
                  <span className="font-mono-meta text-[11px] text-[#999999]">({h.sku})</span>
                </p>
                <p className="text-[#666666]">{h.reason}</p>
              </div>
              <div className="text-right">
                <span
                  className={`font-mono-meta font-bold ${
                    h.change.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {h.change}
                </span>
                <p className="text-[11px] text-[#999999]">{h.date}</p>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
