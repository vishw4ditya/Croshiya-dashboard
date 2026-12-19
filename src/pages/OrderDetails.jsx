import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, CheckCircle2, Circle, Mail, Phone, MapPin, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import ScreenshotViewerModal from '../components/common/ScreenshotViewerModal';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, payments, updateOrderStatus, verifyPayment } = useStore();
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [screenshotOpen, setScreenshotOpen] = useState(false);

  const order = orders.find((o) => o.id === id);
  const linkedPayment =
    payments.find((p) => p.orderId === order?.id || p.id === order?.paymentId) ||
    (order?.screenshotPath
      ? {
          id: order.paymentId || order.id,
          paymentId: order.paymentId || order.id,
          orderId: order.id,
          customerName: order.customerName,
          email: order.email,
          utr: order.utr,
          amount:
            order.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0) -
            (order.discount || 0) +
            (order.shipping || 0),
          status: order.paymentStatus,
          screenshotPath: order.screenshotPath,
          screenshotOriginalSize: order.screenshotOriginalSize,
          screenshotCompressedSize: order.screenshotCompressedSize,
          screenshotMimeType: order.screenshotMimeType,
          screenshotUploadedAt: order.screenshotUploadedAt,
        }
      : null);

  if (!order) {
    return (
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-10 text-center space-y-3">
        <p className="font-display text-lg font-bold">Order not found</p>
        <button
          onClick={() => navigate('/orders')}
          className="px-4 py-2 rounded-xl bg-[#FF3193] text-white text-xs font-semibold cursor-pointer"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const subtotal = order.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const finalTotal = subtotal - order.discount + order.shipping;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/orders')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#555555] hover:text-[#090909] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={order.orderStatus}
            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs font-semibold text-[#090909] focus:outline-none focus:border-[#FF3193]"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>

          <button
            onClick={() => setInvoiceOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#090909] hover:bg-[#2447E8] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Products & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ordered Products */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#090909]">
                  Order {order.id}
                </h3>
                <p className="text-xs text-[#666666]">Placed on {order.orderDate}</p>
              </div>
              <StatusBadge status={order.orderStatus} />
            </div>

            <div className="divide-y divide-[#E5E2DC]">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover border border-[#E5E2DC]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#090909]">{item.name}</p>
                      <p className="text-xs text-[#666666]">
                        Qty: {item.quantity} × ₹{item.unitPrice.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-[#090909]">
                    ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-[#E5E2DC] space-y-2 text-xs">
              <div className="flex justify-between text-[#666666]">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#666666]">
                <span>Discount</span>
                <span className="text-[#FF3193]">-₹{order.discount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#666666]">
                <span>Shipping</span>
                <span>{order.shipping === 0 ? 'Free' : `₹${order.shipping}`}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#090909] pt-2 border-t border-[#E5E2DC]">
                <span>Final Total</span>
                <span>₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Order Timeline */}
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6">
            <h3 className="font-display text-base font-bold text-[#090909] mb-4">Order Timeline</h3>
            <div className="space-y-4">
              {order.timeline.map((t, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  {t.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#FF3193] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#D6D3CD] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        t.completed ? 'text-[#090909]' : 'text-[#999999]'
                      }`}
                    >
                      {t.step}
                    </p>
                    <p className="text-[11px] text-[#666666]">{t.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Customer & Payment */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-[#090909]">Customer Details</h3>
            <div>
              <p className="text-sm font-bold text-[#090909]">{order.customerName}</p>
              <div className="mt-3 space-y-2 text-xs text-[#555555]">
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#2447E8]" /> {order.email}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#FF3193]" /> {order.phone}
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#090909] shrink-0 mt-0.5" />
                  <span>{order.shippingAddress}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E2DC] p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#090909]">Payment Information</h3>
            <div className="flex justify-between text-xs">
              <span className="text-[#666666]">Method</span>
              <span className="font-semibold text-[#090909]">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-xs items-center">
              <span className="text-[#666666]">Payment Status</span>
              <StatusBadge status={order.paymentStatus} />
            </div>
            {order.utr && (
              <div className="flex justify-between text-xs">
                <span className="text-[#666666]">UTR Reference</span>
                <span className="font-mono-meta font-bold text-[#090909]">{order.utr}</span>
              </div>
            )}
            {linkedPayment?.screenshotPath && (
              <button
                type="button"
                onClick={() => setScreenshotOpen(true)}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#090909] hover:bg-[#FF3193] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View Full Screenshot</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Printable Invoice Modal */}
      <Modal
        isOpen={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        title={`Invoice — ${order.id}`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6 text-xs">
          <div className="flex items-start justify-between border-b border-[#E5E2DC] pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#090909]">KNOTÉ</h2>
              <p className="text-[#666666]">Handmade Crochet Fashion & Objects</p>
              <p className="text-[#666666]">14 Chapel Road, Bandra West, Mumbai 400050</p>
            </div>
            <div className="text-right">
              <p className="font-mono-meta font-bold text-sm text-[#090909]">{order.id}</p>
              <p className="text-[#666666]">Date: {order.orderDate}</p>
              <p className="text-[#666666]">Payment: {order.paymentMethod}</p>
            </div>
          </div>

          <div>
            <p className="font-mono-meta uppercase text-[10px] text-[#999999]">Billed To</p>
            <p className="font-bold text-sm text-[#090909] mt-1">{order.customerName}</p>
            <p className="text-[#555555]">{order.shippingAddress}</p>
            <p className="text-[#555555]">{order.phone}</p>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E2DC] text-[10px] font-mono-meta uppercase text-[#999999]">
                <th className="py-2">Item</th>
                <th className="py-2 text-center">Qty</th>
                <th className="py-2 text-right">Unit Price</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]/60">
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 font-medium text-[#090909]">{item.name}</td>
                  <td className="py-2.5 text-center">{item.quantity}</td>
                  <td className="py-2.5 text-right">₹{item.unitPrice.toLocaleString('en-IN')}</td>
                  <td className="py-2.5 text-right font-semibold">
                    ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-[#E5E2DC] pt-3 space-y-1.5 max-w-xs ml-auto">
            <div className="flex justify-between">
              <span className="text-[#666666]">Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#666666]">Discount</span>
              <span>-₹{order.discount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#666666]">Shipping</span>
              <span>{order.shipping === 0 ? 'Free' : `₹${order.shipping}`}</span>
            </div>
            <div className="flex justify-between font-bold text-sm pt-2 border-t border-[#E5E2DC]">
              <span>Grand Total</span>
              <span>₹{finalTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 no-print">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF3193] text-white font-semibold hover:bg-[#e0247f] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print Now
            </button>
          </div>
        </div>
      </Modal>

      <ScreenshotViewerModal
        payment={linkedPayment}
        isOpen={screenshotOpen}
        onClose={() => setScreenshotOpen(false)}
        onApprove={(pid, note) =>
          verifyPayment(pid, 'APPROVED', user?.email || 'Admin', note)
        }
        onReject={(pid, note) =>
          verifyPayment(pid, 'REJECTED', user?.email || 'Admin', note)
        }
      />
    </div>
  );
}
