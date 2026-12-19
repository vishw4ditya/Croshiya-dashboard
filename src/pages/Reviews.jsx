import { useState } from 'react';
import { Star, Check, EyeOff, Trash2, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function Reviews() {
  const { reviews, updateReview, deleteReview } = useStore();
  const [filter, setFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered =
    filter === 'All' ? reviews : reviews.filter((r) => r.status === filter);

  const featuredReviews = reviews.filter((r) => r.featured && r.status === 'Approved');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#090909]">Customer Reviews</h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Moderate product reviews and curate featured testimonials for the storefront
          </p>
        </div>

        <div className="flex gap-1.5 bg-white p-1 rounded-xl border border-[#E5E2DC]">
          {['All', 'Approved', 'Pending', 'Hidden'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                filter === tab ? 'bg-[#090909] text-white' : 'text-[#666666] hover:text-[#090909]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Storefront Featured Review Preview */}
      {featuredReviews.length > 0 && (
        <div className="bg-[#090909] text-white rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-[#FF3193]" />
            <span className="text-[11px] font-mono-meta uppercase tracking-widest text-[#F8C9DC]">
              Storefront Featured Preview ({featuredReviews.length})
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredReviews.slice(0, 2).map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-white/10 border border-white/10">
                <div className="flex items-center gap-1 text-[#FF3193] mb-2">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#FF3193]" />
                  ))}
                </div>
                <p className="text-xs text-white/90 leading-relaxed">&ldquo;{r.message}&rdquo;</p>
                <p className="text-[11px] text-white/60 mt-2 font-medium">
                  — {r.customerName} on {r.productName}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-3">
        {filtered.map((rev) => (
          <div
            key={rev.id}
            className="bg-white rounded-2xl border border-[#E5E2DC] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              <img
                src={rev.productImage}
                alt={rev.productName}
                className="w-14 h-14 rounded-xl object-cover border border-[#E5E2DC] shrink-0"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-sm font-bold text-[#090909]">
                    {rev.customerName}
                  </h3>
                  <span className="text-xs text-[#666666]">on {rev.productName}</span>
                  <StatusBadge status={rev.status} />
                  {rev.featured && (
                    <span className="text-[10px] font-mono-meta uppercase px-2 py-0.5 rounded-full bg-[#F8C9DC]/60 text-[#090909] font-bold">
                      Featured
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 my-1.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < rev.rating ? 'text-[#FF3193] fill-[#FF3193]' : 'text-[#E5E2DC]'
                      }`}
                    />
                  ))}
                  <span className="text-[11px] text-[#999999] ml-2">{rev.date}</span>
                </div>

                <p className="text-xs text-[#444444] leading-relaxed max-w-2xl">{rev.message}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {rev.status !== 'Approved' && (
                <button
                  onClick={() => updateReview(rev.id, { status: 'Approved' })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
              )}
              {rev.status !== 'Hidden' && (
                <button
                  onClick={() => updateReview(rev.id, { status: 'Hidden', featured: false })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5E2DC] text-xs font-medium hover:bg-[#F4F2EE] cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" /> Hide
                </button>
              )}
              <button
                onClick={() => updateReview(rev.id, { featured: !rev.featured })}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  rev.featured
                    ? 'border-[#FF3193] bg-[#FF3193]/10 text-[#FF3193]'
                    : 'border-[#E5E2DC] text-[#090909]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> {rev.featured ? 'Unfeature' : 'Feature'}
              </button>
              <button
                onClick={() => setDeleteTarget(rev)}
                className="p-1.5 rounded-lg border border-[#E5E2DC] text-rose-600 hover:bg-rose-50 cursor-pointer"
                title="Delete Review"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteReview(deleteTarget.id)}
        title="Delete Review"
        message={`Delete review by ${deleteTarget?.customerName}?`}
      />
    </div>
  );
}
