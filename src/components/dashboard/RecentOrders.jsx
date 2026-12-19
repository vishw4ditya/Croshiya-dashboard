import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function RecentOrders({ orders }) {
  const navigate = useNavigate();

  const getOrderTotal = (order) => {
    const sub = order.items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    return sub - order.discount + order.shipping;
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#090909]">Recent Orders</h2>
          <p className="text-xs text-[#666666]">Latest customer purchases across the storefront</p>
        </div>
        <button
          onClick={() => navigate('/orders')}
          className="text-xs font-semibold text-[#FF3193] hover:underline cursor-pointer"
        >
          View All →
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-[#E5E2DC] text-[11px] font-mono-meta uppercase text-[#999999]">
              <th className="py-3 pr-3 font-medium">Order ID</th>
              <th className="py-3 px-3 font-medium">Customer</th>
              <th className="py-3 px-3 font-medium">Product</th>
              <th className="py-3 px-3 font-medium">Order Date</th>
              <th className="py-3 px-3 font-medium">Amount</th>
              <th className="py-3 px-3 font-medium">Payment</th>
              <th className="py-3 px-3 font-medium">Status</th>
              <th className="py-3 pl-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E2DC]/60 text-xs">
            {orders.slice(0, 5).map((order) => (
              <tr key={order.id} className="hover:bg-[#F4F2EE]/40 transition-colors">
                <td className="py-3.5 pr-3 font-mono-meta font-bold text-[#090909]">{order.id}</td>
                <td className="py-3.5 px-3 font-medium text-[#090909]">{order.customerName}</td>
                <td className="py-3.5 px-3 text-[#555555] max-w-[180px] truncate">
                  {order.items[0]?.name}
                  {order.items.length > 1 && ` +${order.items.length - 1}`}
                </td>
                <td className="py-3.5 px-3 text-[#666666]">{order.orderDate}</td>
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
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E5E2DC] text-[11px] font-medium text-[#090909] hover:border-[#FF3193] hover:text-[#FF3193] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
