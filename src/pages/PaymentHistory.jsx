import { useMemo, useState } from 'react';
import { History, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import SearchBar from '../components/common/SearchBar';
import StatusBadge from '../components/common/StatusBadge';

export default function PaymentHistory() {
  const { payments } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const matchSearch =
        !q ||
        (p.orderId || '').toLowerCase().includes(q) ||
        (p.paymentId || '').toLowerCase().includes(q) ||
        (p.utr || '').toLowerCase().includes(q) ||
        (p.customerName || '').toLowerCase().includes(q);
      const matchStatus = filter === 'All' || p.status === filter;
      return matchSearch && matchStatus;
    });
  }, [payments, search, filter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#090909]">
          Payment Audit History
        </h2>
        <p className="text-xs text-[#666666] mt-0.5">
          Immutable log of all UPI payment submissions, verifications, rejections, and resubmissions
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search Payment ID, Order ID, UTR, or customer..."
          className="sm:w-80"
        />

        <div className="flex flex-wrap gap-1.5 bg-[#F4F2EE] p-1 rounded-xl">
          {[
            { label: 'All', value: 'All' },
            { label: 'Approved', value: 'APPROVED' },
            { label: 'Rejected', value: 'REJECTED' },
            { label: 'Pending', value: 'VERIFICATION_PENDING' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                filter === tab.value
                  ? 'bg-[#090909] text-white'
                  : 'text-[#666666] hover:text-[#090909]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-12 text-center text-xs text-[#666666]">
          No payment audit records found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((pay) => {
            const history = Array.isArray(pay.auditHistory) ? pay.auditHistory : [];
            return (
              <div
                key={pay.paymentId || pay.id}
                className="bg-white rounded-2xl border border-[#E5E2DC] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5E2DC]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono-meta text-xs font-bold text-[#090909]">
                      {pay.paymentId || pay.id}
                    </span>
                    <span className="font-mono-meta text-xs font-semibold text-[#2447E8]">
                      {pay.orderId}
                    </span>
                    <span className="text-xs font-medium text-[#090909]">
                      {pay.customerName}
                    </span>
                    <span className="font-mono-meta text-xs text-[#555555]">
                      UTR: {pay.utr}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm font-bold text-[#090909]">
                      ₹{Number(pay.amount || 0).toLocaleString('en-IN')}
                    </span>
                    <StatusBadge status={pay.status} />
                  </div>
                </div>

                {pay.rejectionReason && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    <span className="font-bold">Rejection Reason:</span> {pay.rejectionReason}
                    {pay.rejectionNote ? ` — ${pay.rejectionNote}` : ''}
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-[11px] font-mono-meta uppercase text-[#999999] flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" /> Audit Trail ({history.length})
                  </p>
                  <div className="space-y-2 pl-2 border-l-2 border-[#E5E2DC]">
                    {history.map((entry, idx) => (
                      <div key={idx} className="pl-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          {entry.action === 'APPROVED' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          ) : entry.action === 'REJECTED' ? (
                            <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-[#2447E8] shrink-0" />
                          )}
                          <span className="font-semibold text-[#090909]">{entry.action}</span>
                          <span className="text-[#555555]">by {entry.by}</span>
                          {entry.note && <span className="text-[#666666]">· {entry.note}</span>}
                        </div>
                        <span className="text-[11px] font-mono-meta text-[#999999]">
                          {entry.at ? new Date(entry.at).toLocaleString('en-IN') : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
