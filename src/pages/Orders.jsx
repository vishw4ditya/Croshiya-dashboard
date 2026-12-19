import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import SearchBar from '../components/common/SearchBar';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';

const ORDER_STATUSES = [
  'All Orders',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export default function Orders() {
  const { orders } = useStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('All Orders');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const getOrderTotal = (o) => {
    const sub = o.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    return sub - o.discount + o.shipping;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchTab = activeTab === 'All Orders' || o.orderStatus === activeTab;
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q));
      const matchDate = !dateFilter || o.orderDate === dateFilter;
      return matchTab && matchSearch && matchDate;
    });
  }, [orders, activeTab, search, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#090909]">Order Management</h2>
        <p className="text-xs text-[#666666] mt-0.5">
          Track customer orders, update fulfillment stages, and print invoices
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {ORDER_STATUSES.map((status) => {
          const count =
            status === 'All Orders'
              ? orders.length
              : orders.filter((o) => o.orderStatus === status).length;
          const active = activeTab === status;
          return (
            <button
              key={status}
              onClick={() => {
                setActiveTab(status);
                setPage(1);
              }}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#090909] text-white border-[#090909]'
                  : 'bg-white text-[#090909] border-[#E5E2DC] hover:border-[#FF3193]'
              }`}
            >
              <p className={`text-[11px] font-medium ${active ? 'text-white/70' : 'text-[#666666]'}`}>
                {status}
              </p>
              <p className="font-display text-xl font-bold mt-1">{count}</p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search Order ID, customer, or product..."
          className="sm:w-80"
        />
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#E5E2DC] text-xs bg-white"
          />
          {dateFilter && (
            <button
              onClick={() => setDateFilter('')}
              className="text-xs text-[#FF3193] font-medium hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-[#E5E2DC] text-[11px] font-mono-meta uppercase text-[#999999]">
                <th className="py-3 pr-3 font-medium">Order ID</th>
                <th className="py-3 px-3 font-medium">Customer</th>
                <th className="py-3 px-3 font-medium">Order Date</th>
                <th className="py-3 px-3 font-medium">Products</th>
                <th className="py-3 px-3 font-medium">Total Amount</th>
                <th className="py-3 px-3 font-medium">Payment</th>
                <th className="py-3 px-3 font-medium">Order Status</th>
                <th className="py-3 pl-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]/60 text-xs">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#666666]">
                    No orders found for this filter.
                  </td>
                </tr>
              ) : (
                paginated.map((order) => (
                  <tr key={order.id} className="hover:bg-[#F4F2EE]/40 transition-colors">
                    <td className="py-3.5 pr-3 font-mono-meta font-bold text-[#090909]">
                      {order.id}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#090909]">{order.customerName}</td>
                    <td className="py-3.5 px-3 text-[#666666]">{order.orderDate}</td>
                    <td className="py-3.5 px-3 text-[#444444]">
                      {order.items[0]?.name}
                      {order.items.length > 1 && (
                        <span className="ml-1 text-[11px] text-[#2447E8] font-medium">
                          +{order.items.length - 1} more
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#090909]">
                      ₹{getOrderTotal(order).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <button
                        onClick={() => navigate(`/orders/${order.id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E2DC] text-xs font-medium hover:border-[#FF3193] hover:text-[#FF3193] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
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
    </div>
  );
}
