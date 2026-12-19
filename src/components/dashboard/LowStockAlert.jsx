import { AlertTriangle, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

export default function LowStockAlert() {
  const { products, adjustStock } = useStore();
  const navigate = useNavigate();

  const lowStock = products.filter((p) => p.stock <= p.lowStockThreshold);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#090909]">Low Stock Alert</h2>
            <p className="text-xs text-[#666666]">{lowStock.length} items need restocking</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/inventory')}
          className="text-xs font-semibold text-[#FF3193] hover:underline cursor-pointer"
        >
          Manage →
        </button>
      </div>

      {lowStock.length === 0 ? (
        <p className="text-xs text-[#666666] py-6 text-center">All products are well stocked!</p>
      ) : (
        <div className="space-y-3">
          {lowStock.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F4F2EE]/60 border border-[#E5E2DC]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-10 h-10 rounded-lg object-cover border border-[#E5E2DC] shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#090909] truncate">{item.name}</p>
                  <p className="text-[11px] font-medium text-rose-600">
                    {item.stock === 0 ? 'Out of stock' : `${item.stock} remaining`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => adjustStock(item.id, 5, 'Quick restock from overview')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#090909] hover:bg-[#2447E8] text-white text-[11px] font-medium transition-colors shrink-0 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> +5
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
