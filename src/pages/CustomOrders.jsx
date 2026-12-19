import { useState } from 'react';
import { Eye, Sparkles, Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';

export default function CustomOrders() {
  const { customOrders, updateCustomOrder } = useStore();
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  const [quote, setQuote] = useState({
    materialCost: 0,
    labourCost: 0,
    additionalCost: 0,
    estimatedDelivery: '',
  });

  const openDetail = (req) => {
    setSelected(req);
    setQuote({
      materialCost: req.quotation.materialCost,
      labourCost: req.quotation.labourCost,
      additionalCost: req.quotation.additionalCost,
      estimatedDelivery: req.quotation.estimatedDelivery,
    });
  };

  const finalQuotation =
    Number(quote.materialCost || 0) +
    Number(quote.labourCost || 0) +
    Number(quote.additionalCost || 0);

  const handleAction = (newStatus) => {
    if (!selected) return;
    const updated = {
      status: newStatus,
      quotation: { ...quote },
    };
    updateCustomOrder(selected.id, updated);
    setSelected((prev) => ({ ...prev, ...updated }));
  };

  const filtered =
    statusFilter === 'All'
      ? customOrders
      : customOrders.filter((c) => c.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">
            Custom Crochet Orders
          </h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Review bespoke crochet commissions, calculate artisan quotations, and track production
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs font-medium text-[#090909]"
        >
          <option value="All">All Requests ({customOrders.length})</option>
          {[
            'New Request',
            'Under Review',
            'Quotation Sent',
            'Approved',
            'In Production',
            'Completed',
            'Rejected',
          ].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[#E5E2DC] text-[11px] font-mono-meta uppercase text-[#999999]">
                <th className="py-3 pr-3 font-medium">Request ID</th>
                <th className="py-3 px-3 font-medium">Customer</th>
                <th className="py-3 px-3 font-medium">Product Type</th>
                <th className="py-3 px-3 font-medium">Colour & Size</th>
                <th className="py-3 px-3 font-medium">Expected Budget</th>
                <th className="py-3 px-3 font-medium">Date</th>
                <th className="py-3 px-3 font-medium">Status</th>
                <th className="py-3 pl-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]/60 text-xs">
              {filtered.map((req) => (
                <tr key={req.id} className="hover:bg-[#F4F2EE]/40">
                  <td className="py-3.5 pr-3 font-mono-meta font-bold text-[#090909]">{req.id}</td>
                  <td className="py-3.5 px-3 font-medium text-[#090909]">{req.customerName}</td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={req.referenceImage}
                        alt={req.productType}
                        className="w-9 h-9 rounded-lg object-cover border border-[#E5E2DC]"
                      />
                      <span className="font-medium text-[#090909]">{req.productType}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-[#555555]">
                    {req.requestedColour} · {req.size}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-[#090909]">
                    ₹{req.expectedBudget.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-3 text-[#666666]">{req.requestDate}</td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      onClick={() => openDetail(req)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090909] hover:bg-[#FF3193] text-white text-[11px] font-medium transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect & Quote
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Custom Order Detail & Quotation Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Custom Request ${selected?.id} — ${selected?.productType}`}
        subtitle={`Requested by ${selected?.customerName} on ${selected?.requestDate}`}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Specs */}
            <div className="space-y-4">
              <img
                src={selected.referenceImage}
                alt={selected.productType}
                className="w-full h-52 object-cover rounded-xl border border-[#E5E2DC]"
              />
              <div className="p-4 rounded-xl bg-[#F4F2EE] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#666666]">Status</span>
                  <StatusBadge status={selected.status} />
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">Requested Colour</span>
                  <span className="font-semibold text-[#090909]">{selected.requestedColour}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">Size / Dimensions</span>
                  <span className="font-semibold text-[#090909]">{selected.size}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">Expected Budget</span>
                  <span className="font-semibold text-[#2447E8]">
                    ₹{selected.expectedBudget.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">Est. Production Time</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#090909]">
                    <Clock className="w-3 h-3 text-[#FF3193]" /> {selected.estimatedTime}
                  </span>
                </div>
              </div>

              <div className="text-xs">
                <p className="font-semibold text-[#090909] mb-1">Customer Instructions</p>
                <p className="text-[#555555] leading-relaxed p-3 rounded-xl border border-[#E5E2DC]">
                  {selected.instructions}
                </p>
              </div>
            </div>

            {/* Right: Quotation Panel */}
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-[#E5E2DC] space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#FF3193]" />
                  <h4 className="font-display text-sm font-bold text-[#090909]">
                    Artisan Quotation Builder
                  </h4>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#555555] mb-1">
                    Material / Yarn Cost (₹)
                  </label>
                  <input
                    type="number"
                    value={quote.materialCost}
                    onChange={(e) => setQuote({ ...quote, materialCost: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E2DC] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#555555] mb-1">
                    Artisan Labour Cost (₹)
                  </label>
                  <input
                    type="number"
                    value={quote.labourCost}
                    onChange={(e) => setQuote({ ...quote, labourCost: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E2DC] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#555555] mb-1">
                    Additional Packaging / Hardware (₹)
                  </label>
                  <input
                    type="number"
                    value={quote.additionalCost}
                    onChange={(e) => setQuote({ ...quote, additionalCost: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E2DC] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#555555] mb-1">
                    Estimated Delivery Date
                  </label>
                  <input
                    type="date"
                    value={quote.estimatedDelivery}
                    onChange={(e) => setQuote({ ...quote, estimatedDelivery: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E2DC] text-xs"
                  />
                </div>

                <div className="pt-3 border-t border-[#E5E2DC] flex items-center justify-between">
                  <span className="text-xs font-medium text-[#666666]">Final Quotation</span>
                  <span className="font-display text-lg font-bold text-[#090909]">
                    ₹{finalQuotation.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => handleAction('Quotation Sent')}
                  className="w-full py-2.5 rounded-xl bg-[#2447E8] hover:bg-[#1d39be] text-white text-xs font-bold uppercase tracking-wide cursor-pointer"
                >
                  SEND QUOTATION
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleAction('Approved')}
                    className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold uppercase cursor-pointer"
                  >
                    APPROVE REQUEST
                  </button>
                  <button
                    onClick={() => handleAction('Rejected')}
                    className="py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold uppercase cursor-pointer"
                  >
                    REJECT REQUEST
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleAction('In Production')}
                    className="py-2 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] text-white text-[11px] font-bold uppercase cursor-pointer"
                  >
                    MARK IN PRODUCTION
                  </button>
                  <button
                    onClick={() => handleAction('Completed')}
                    className="py-2 rounded-xl bg-[#090909] hover:bg-[#222222] text-white text-[11px] font-bold uppercase cursor-pointer"
                  >
                    MARK COMPLETED
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
