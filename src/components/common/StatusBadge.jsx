const STATUS_STYLES = {
  // Product / Category / Discount
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Inactive: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  Draft: 'bg-neutral-100 text-neutral-700 border-neutral-300',
  Archived: 'bg-neutral-200 text-neutral-600 border-neutral-300',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
  'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Orders & Payment
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmed: 'bg-[#2447E8]/10 text-[#2447E8] border-[#2447E8]/20',
  Processing: 'bg-[#FF3193]/10 text-[#FF3193] border-[#FF3193]/20',
  Shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  VERIFICATION_PENDING: 'bg-amber-50 text-amber-800 border-amber-300',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  Refunded: 'bg-neutral-100 text-neutral-600 border-neutral-200',

  // Custom Orders
  'New Request': 'bg-[#FF3193]/10 text-[#FF3193] border-[#FF3193]/25',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  'Quotation Sent': 'bg-[#2447E8]/10 text-[#2447E8] border-[#2447E8]/25',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'In Production': 'bg-[#F8C9DC]/60 text-[#090909] border-[#FF3193]/30',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',

  // Customer / Review
  VIP: 'bg-[#FF3193] text-white border-[#FF3193]',
  Hidden: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  Expired: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  Upcoming: 'bg-[#2447E8]/10 text-[#2447E8] border-[#2447E8]/20',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-neutral-100 text-neutral-700 border-neutral-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${style}`}
    >
      {status}
    </span>
  );
}
