import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  LayoutGrid,
  List,
  Edit3,
  Trash2,
  Star,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import SearchBar from '../components/common/SearchBar';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function Products() {
  const { products, categories, deleteProduct, updateProduct } = useStore();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('table');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pageSize = 6;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'All' || p.category === categoryFilter;
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.salePrice - b.salePrice);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.salePrice - a.salePrice);
    else list = [...list].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    return list;
  }, [products, search, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">Crochet Catalog</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Manage handmade crochet products, pricing, variants, and visibility
          </p>
        </div>
        <button
          onClick={() => navigate('/products/new')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search by product name or SKU..."
          className="lg:w-72"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs text-[#090909] focus:outline-none focus:border-[#FF3193]"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs text-[#090909] focus:outline-none focus:border-[#FF3193]"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Out of Stock">Out of Stock</option>
            <option value="Archived">Archived</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs text-[#090909] focus:outline-none focus:border-[#FF3193]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <div className="inline-flex bg-[#F4F2EE] p-1 rounded-xl">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-[#090909] shadow-xs' : 'text-[#666666]'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-[#090909] shadow-xs' : 'text-[#666666]'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Product List */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E5E2DC] text-[11px] font-mono-meta uppercase text-[#999999]">
                  <th className="py-3 pr-3 font-medium">Product</th>
                  <th className="py-3 px-3 font-medium">SKU</th>
                  <th className="py-3 px-3 font-medium">Category</th>
                  <th className="py-3 px-3 font-medium">Price</th>
                  <th className="py-3 px-3 font-medium">Stock</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium text-center">Featured</th>
                  <th className="py-3 pl-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC]/60 text-xs">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-[#666666]">
                      No products match your filters.
                    </td>
                  </tr>
                ) : (
                  paginated.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#F4F2EE]/40 transition-colors">
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-11 h-11 rounded-xl object-cover border border-[#E5E2DC] shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-[#090909]">{prod.name}</p>
                            <p className="text-[11px] text-[#666666]">{prod.handmadeTime} craft</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono-meta text-[#555555]">{prod.sku}</td>
                      <td className="py-3.5 px-3 text-[#444444]">{prod.category}</td>
                      <td className="py-3.5 px-3 font-semibold text-[#090909]">
                        ₹{prod.salePrice.toLocaleString('en-IN')}
                        {prod.price > prod.salePrice && (
                          <span className="ml-1.5 text-[11px] text-[#999999] line-through">
                            ₹{prod.price}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`font-semibold ${
                            prod.stock === 0
                              ? 'text-rose-600'
                              : prod.stock <= prod.lowStockThreshold
                              ? 'text-amber-600'
                              : 'text-[#090909]'
                          }`}
                        >
                          {prod.stock} units
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge status={prod.status} />
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <button
                          onClick={() => updateProduct(prod.id, { featured: !prod.featured })}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            prod.featured
                              ? 'text-[#FF3193] bg-[#F8C9DC]/40'
                              : 'text-[#999999] hover:bg-[#F4F2EE]'
                          }`}
                          title="Toggle Featured"
                        >
                          <Star className={`w-4 h-4 ${prod.featured ? 'fill-[#FF3193]' : ''}`} />
                        </button>
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => navigate(`/products/edit/${prod.id}`)}
                            className="p-1.5 rounded-lg border border-[#E5E2DC] text-[#090909] hover:border-[#2447E8] hover:text-[#2447E8] cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(prod)}
                            className="p-1.5 rounded-lg border border-[#E5E2DC] text-[#090909] hover:border-rose-500 hover:text-rose-600 cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filtered.length}
            pageSize={pageSize}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginated.map((prod) => (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-[#E5E2DC] overflow-hidden group hover:shadow-sm transition-shadow"
              >
                <div className="relative h-52 overflow-hidden bg-[#F4F2EE]">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    <StatusBadge status={prod.status} />
                  </div>
                  <button
                    onClick={() => updateProduct(prod.id, { featured: !prod.featured })}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        prod.featured ? 'text-[#FF3193] fill-[#FF3193]' : 'text-[#666666]'
                      }`}
                    />
                  </button>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-mono-meta text-[#999999]">{prod.sku}</p>
                      <h3 className="font-display text-sm font-bold text-[#090909] mt-0.5">
                        {prod.name}
                      </h3>
                    </div>
                    <p className="font-display text-sm font-bold text-[#090909]">
                      ₹{prod.salePrice.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <p className="text-xs text-[#666666] mt-1">{prod.category}</p>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#E5E2DC]">
                    <span className="text-xs font-medium text-[#444444]">Stock: {prod.stock}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => navigate(`/products/edit/${prod.id}`)}
                        className="px-3 py-1.5 rounded-lg border border-[#E5E2DC] text-xs font-medium hover:border-[#2447E8] hover:text-[#2447E8] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(prod)}
                        className="px-3 py-1.5 rounded-lg border border-[#E5E2DC] text-xs font-medium hover:border-rose-500 hover:text-rose-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] px-5 pb-4">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={filtered.length}
              pageSize={pageSize}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteProduct(deleteTarget.id)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This will remove it from your catalog.`}
      />
    </div>
  );
}
