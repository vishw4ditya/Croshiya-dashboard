import { useMemo, useState } from 'react';
import { Eye, Mail, Phone, MapPin, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import SearchBar from '../components/common/SearchBar';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';

export default function Customers() {
  const { customers, orders } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [customers, search, statusFilter]);

  const customerOrders = selected
    ? orders.filter((o) => o.customerId === selected.id || o.customerName === selected.name)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#090909]">Customer Directory</h2>
        <p className="text-xs text-[#666666] mt-0.5">
          View customer profiles, spending history, favourite crochet pieces, and activity
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search name, email, or city..."
          className="sm:w-80"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs text-[#090909]"
        >
          <option value="All">All Statuses</option>
          <option value="VIP">VIP</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[#E5E2DC] text-[11px] font-mono-meta uppercase text-[#999999]">
                <th className="py-3 pr-3 font-medium">Customer</th>
                <th className="py-3 px-3 font-medium">Email</th>
                <th className="py-3 px-3 font-medium">Phone</th>
                <th className="py-3 px-3 font-medium">Total Orders</th>
                <th className="py-3 px-3 font-medium">Total Spending</th>
                <th className="py-3 px-3 font-medium">Last Order</th>
                <th className="py-3 px-3 font-medium">Status</th>
                <th className="py-3 pl-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]/60 text-xs">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-[#F4F2EE]/40">
                  <td className="py-3.5 pr-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#F8C9DC] text-[#090909] font-display font-bold flex items-center justify-center shrink-0">
                        {cust.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>
                      <div>
                        <p className="font-semibold text-[#090909]">{cust.name}</p>
                        <p className="text-[11px] text-[#666666]">{cust.city}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-[#555555]">{cust.email}</td>
                  <td className="py-3.5 px-3 text-[#555555]">{cust.phone}</td>
                  <td className="py-3.5 px-3 font-semibold text-[#090909]">{cust.totalOrders}</td>
                  <td className="py-3.5 px-3 font-bold text-[#090909]">
                    ₹{cust.totalSpending.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-3 text-[#666666]">{cust.lastOrder}</td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={cust.status} />
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      onClick={() => setSelected(cust)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E2DC] text-xs font-medium hover:border-[#FF3193] hover:text-[#FF3193] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? 'Customer Profile'}
        subtitle={`${selected?.city} · ${selected?.status} Member`}
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F4F2EE]">
              <div className="space-y-1.5">
                <p className="flex items-center gap-2 text-[#444444]">
                  <Mail className="w-3.5 h-3.5 text-[#2447E8]" /> {selected.email}
                </p>
                <p className="flex items-center gap-2 text-[#444444]">
                  <Phone className="w-3.5 h-3.5 text-[#FF3193]" /> {selected.phone}
                </p>
                <p className="flex items-center gap-2 text-[#444444]">
                  <MapPin className="w-3.5 h-3.5 text-[#090909]" /> {selected.city}, India
                </p>
              </div>
              <div className="sm:text-right space-y-1">
                <p className="text-[#666666]">Lifetime Spending</p>
                <p className="font-display text-xl font-bold text-[#090909]">
                  ₹{selected.totalSpending.toLocaleString('en-IN')}
                </p>
                <p className="text-[#FF3193] font-medium">{selected.totalOrders} total orders</p>
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-[#090909] mb-2 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#FF3193]" /> Favourite Products
              </h4>
              <div className="flex flex-wrap gap-2">
                {selected.favourites.map((fav) => (
                  <span
                    key={fav}
                    className="px-3 py-1 rounded-full bg-[#F8C9DC]/50 text-[#090909] font-medium"
                  >
                    {fav}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-[#090909] mb-2">Order History</h4>
              {customerOrders.length === 0 ? (
                <p className="text-[#666666]">No recent orders in current view.</p>
              ) : (
                <div className="space-y-2">
                  {customerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl border border-[#E5E2DC] flex items-center justify-between"
                    >
                      <div>
                        <span className="font-mono-meta font-bold text-[#090909]">{o.id}</span>
                        <span className="text-[#666666] ml-2">{o.orderDate}</span>
                      </div>
                      <StatusBadge status={o.orderStatus} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-[#090909] mb-2">
                Recent Activities
              </h4>
              <ul className="space-y-1.5 text-[#555555]">
                {selected.activities.map((act, i) => (
                  <li key={i}>• {act}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
