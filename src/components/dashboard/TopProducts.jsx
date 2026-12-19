import { useNavigate } from 'react-router-dom';

export default function TopProducts({ products }) {
  const navigate = useNavigate();
  const top = [...products].sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 4);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#090909]">Top Selling Products</h2>
          <p className="text-xs text-[#666666]">Best performing handmade pieces</p>
        </div>
        <button
          onClick={() => navigate('/products')}
          className="text-xs font-semibold text-[#2447E8] hover:underline cursor-pointer"
        >
          Catalog →
        </button>
      </div>

      <div className="space-y-3.5">
        {top.map((prod) => (
          <div
            key={prod.id}
            onClick={() => navigate(`/products/edit/${prod.id}`)}
            className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#F4F2EE]/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={prod.image}
                alt={prod.name}
                className="w-11 h-11 rounded-xl object-cover border border-[#E5E2DC] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#090909] truncate">{prod.name}</p>
                <p className="text-[11px] text-[#666666] truncate">{prod.category}</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs font-bold text-[#090909]">
                ₹{prod.revenue.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-[#FF3193] font-medium">{prod.unitsSold} sold</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
