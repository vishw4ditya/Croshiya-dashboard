import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Eye,
  ZoomIn,
  ZoomOut,
  Download,
  Maximize2,
  Loader2,
  AlertCircle,
  Clock,
  IndianRupee,
  ShieldCheck,
} from 'lucide-react';
import { getDownloadURL, ref } from 'firebase/storage';
import { storage } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import SearchBar from '../components/common/SearchBar';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import Modal from '../components/common/Modal';

const REJECTION_REASONS = [
  'Payment not received.',
  'Incorrect amount.',
  'Invalid UTR.',
  'Duplicate transaction.',
  'Invalid screenshot.',
  'Other.',
];

function formatBytes(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return 'N/A';
  const kb = Number(bytes) / 1024;
  return kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb.toFixed(1)} KB`;
}

function ScreenshotThumbnail({ path }) {
  const [url, setUrl] = useState('');
  const [err, setErr] = useState(false);

  useEffect(() => {
    let active = true;
    if (!path) return;
    getDownloadURL(ref(storage, path))
      .then((res) => {
        if (active) setUrl(res);
      })
      .catch(() => {
        if (active) setErr(true);
      });
    return () => {
      active = false;
    };
  }, [path]);

  if (!path) return <span className="text-[11px] text-[#999999]">None</span>;
  if (err) return <span className="text-[11px] text-rose-600">Restricted</span>;
  if (!url) return <div className="w-10 h-10 rounded-lg bg-[#F4F2EE] animate-pulse" />;

  return (
    <img
      src={url}
      alt="Payment screenshot"
      className="w-10 h-10 rounded-lg object-cover border border-[#E5E2DC]"
    />
  );
}

export default function PaymentVerification() {
  const { payments, orders, loading, approvePayment, rejectPayment } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Detail modal state
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const [screenshotError, setScreenshotError] = useState('');
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);

  // Approve modal state
  const [approveOpen, setApproveOpen] = useState(false);
  const [checks, setChecks] = useState({
    bankVisible: false,
    utrMatches: false,
    amountMatches: false,
    uniqueUtr: false,
  });
  const [actionLoading, setActionLoading] = useState(false);

  // Reject modal state
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState(REJECTION_REASONS[0]);
  const [rejectNote, setRejectNote] = useState('');

  // Join order info by orderId
  const orderMap = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      map[o.id] = o;
    });
    return map;
  }, [orders]);

  // Overview stats
  const stats = useMemo(() => {
    const total = payments.length;
    const pending = payments.filter((p) => p.status === 'VERIFICATION_PENDING').length;
    const approvedList = payments.filter((p) => p.status === 'APPROVED' || p.status === 'PAID');
    const rejected = payments.filter((p) => p.status === 'REJECTED').length;
    const verifiedAmount = approvedList.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    return {
      total,
      pending,
      approved: approvedList.length,
      rejected,
      verifiedAmount,
    };
  }, [payments]);

  // Filtered list
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const matchSearch =
        !q ||
        (p.orderId || '').toLowerCase().includes(q) ||
        (p.customerName || '').toLowerCase().includes(q) ||
        (p.utr || '').toLowerCase().includes(q) ||
        (p.paymentId || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      const dateStr = (p.screenshotUploadedAt || '').slice(0, 10);
      const matchFrom = !fromDate || (dateStr && dateStr >= fromDate);
      const matchTo = !toDate || (dateStr && dateStr <= toDate);
      return matchSearch && matchStatus && matchFrom && matchTo;
    });
  }, [payments, search, statusFilter, fromDate, toDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openPaymentDetail = async (payment) => {
    setSelectedPayment(payment);
    setZoom(1);
    setFullscreen(false);
    setScreenshotUrl('');
    setScreenshotError('');

    if (payment.screenshotPath) {
      setScreenshotLoading(true);
      try {
        const url = await getDownloadURL(ref(storage, payment.screenshotPath));
        setScreenshotUrl(url);
      } catch (err) {
        setScreenshotError(err?.message || 'Unable to load screenshot from Firebase Storage.');
      } finally {
        setScreenshotLoading(false);
      }
    }
  };

  const handleDownloadScreenshot = async () => {
    if (!screenshotUrl || !selectedPayment) return;
    try {
      const res = await fetch(screenshotUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${selectedPayment.paymentId}-${selectedPayment.orderId}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(screenshotUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const allChecked =
    checks.bankVisible && checks.utrMatches && checks.amountMatches && checks.uniqueUtr;

  const handleConfirmApprove = async () => {
    if (!selectedPayment || !allChecked) return;
    setActionLoading(true);
    const ok = await approvePayment(selectedPayment.paymentId);
    setActionLoading(false);
    if (ok) {
      setApproveOpen(false);
      setSelectedPayment(null);
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!selectedPayment || !rejectReason) return;
    setActionLoading(true);
    const ok = await rejectPayment(selectedPayment.paymentId, rejectReason, rejectNote.trim());
    setActionLoading(false);
    if (ok) {
      setRejectOpen(false);
      setSelectedPayment(null);
      setRejectNote('');
    }
  };

  const selectedOrder = selectedPayment ? orderMap[selectedPayment.orderId] : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#090909]">
          Manual UPI Payment Verification
        </h2>
        <p className="text-xs text-[#666666] mt-0.5">
          Inspect customer UTRs and screenshots, verify bank receipts, and approve or reject orders
        </p>
      </div>

      {/* Overview Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4">
          <p className="text-xs text-[#666666]">Total Submissions</p>
          <p className="font-display text-2xl font-bold text-[#090909] mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#666666]">Pending Verification</p>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-display text-2xl font-bold text-amber-600 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#666666]">Approved Payments</p>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-display text-2xl font-bold text-emerald-600 mt-1">{stats.approved}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4">
          <p className="text-xs text-[#666666]">Rejected Payments</p>
          <p className="font-display text-2xl font-bold text-rose-600 mt-1">{stats.rejected}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 col-span-2 md:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#666666]">Verified Revenue</p>
            <IndianRupee className="w-4 h-4 text-[#FF3193]" />
          </div>
          <p className="font-display text-2xl font-bold text-[#090909] mt-1">
            ₹{stats.verifiedAmount.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search Order ID, Customer Name, or UTR..."
          className="lg:w-80"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs text-[#090909]"
          >
            <option value="All">All Statuses</option>
            <option value="VERIFICATION_PENDING">Pending Verification</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs"
            title="From Date"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#E5E2DC] bg-white text-xs"
            title="To Date"
          />
          {(fromDate || toDate) && (
            <button
              onClick={() => {
                setFromDate('');
                setToDate('');
              }}
              className="text-xs text-[#FF3193] font-medium hover:underline cursor-pointer"
            >
              Clear Dates
            </button>
          )}
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5">
        {loading ? (
          <div className="py-12 flex flex-col items-center gap-2 text-xs text-[#666666]">
            <Loader2 className="w-5 h-5 text-[#FF3193] animate-spin" />
            Loading payment submissions from Firestore...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[980px]">
              <thead>
                <tr className="border-b border-[#E5E2DC] text-[11px] font-mono-meta uppercase text-[#999999]">
                  <th className="py-3 pr-3 font-medium">Payment ID</th>
                  <th className="py-3 px-3 font-medium">Order ID</th>
                  <th className="py-3 px-3 font-medium">Customer</th>
                  <th className="py-3 px-3 font-medium">Phone & Email</th>
                  <th className="py-3 px-3 font-medium">Amount</th>
                  <th className="py-3 px-3 font-medium">UTR / Ref</th>
                  <th className="py-3 px-3 font-medium">Screenshot</th>
                  <th className="py-3 px-3 font-medium">Submitted</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 pl-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC]/60 text-xs">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-[#666666]">
                      No UPI payment submissions match your filters.
                    </td>
                  </tr>
                ) : (
                  paginated.map((pay) => {
                    const ord = orderMap[pay.orderId];
                    const phone = pay.phone || ord?.phone || 'N/A';
                    return (
                      <tr key={pay.paymentId || pay.id} className="hover:bg-[#F4F2EE]/40">
                        <td className="py-3.5 pr-3 font-mono-meta font-bold text-[#090909]">
                          {pay.paymentId || pay.id}
                        </td>
                        <td className="py-3.5 px-3 font-mono-meta font-semibold text-[#2447E8]">
                          {pay.orderId}
                        </td>
                        <td className="py-3.5 px-3 font-medium text-[#090909]">
                          {pay.customerName}
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="text-[#090909]">{phone}</p>
                          <p className="text-[11px] text-[#666666]">{pay.email}</p>
                        </td>
                        <td className="py-3.5 px-3 font-bold text-[#090909]">
                          ₹{Number(pay.amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-3 font-mono-meta font-semibold text-[#090909]">
                          {pay.utr}
                        </td>
                        <td className="py-3.5 px-3">
                          <ScreenshotThumbnail path={pay.screenshotPath} />
                        </td>
                        <td className="py-3.5 px-3 text-[#666666]">
                          {(pay.screenshotUploadedAt || '').slice(0, 10)}
                        </td>
                        <td className="py-3.5 px-3">
                          <StatusBadge status={pay.status} />
                        </td>
                        <td className="py-3.5 pl-3 text-right">
                          <button
                            onClick={() => openPaymentDetail(pay)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090909] hover:bg-[#FF3193] text-white text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> View Payment
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          totalItems={filtered.length}
          pageSize={pageSize}
        />
      </div>

      {/* Payment Details & Screenshot Viewer Modal */}
      <Modal
        isOpen={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        title={`Payment ${selectedPayment?.paymentId || ''} — Order ${selectedPayment?.orderId || ''}`}
        subtitle={`Submitted on ${
          selectedPayment?.screenshotUploadedAt
            ? new Date(selectedPayment.screenshotUploadedAt).toLocaleString('en-IN')
            : 'N/A'
        }`}
        maxWidth="max-w-4xl"
      >
        {selectedPayment && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Payment & Order Metadata */}
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#F4F2EE] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#666666]">Verification Status</span>
                  <StatusBadge status={selectedPayment.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#666666]">Order Payable Amount</span>
                  <span className="font-display text-base font-bold text-[#090909]">
                    ₹{Number(selectedPayment.amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#666666]">Submitted UTR</span>
                  <span className="font-mono-meta font-bold text-[#2447E8]">
                    {selectedPayment.utr}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#666666]">Original / Compressed Size</span>
                  <span className="font-mono-meta text-[#090909]">
                    {formatBytes(selectedPayment.screenshotOriginalSize)} →{' '}
                    {formatBytes(selectedPayment.screenshotCompressedSize)}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#E5E2DC] space-y-1.5">
                <p className="font-display text-sm font-bold text-[#090909]">Customer Details</p>
                <p className="font-medium text-[#090909]">{selectedPayment.customerName}</p>
                <p className="text-[#555555]">{selectedPayment.email}</p>
                <p className="text-[#555555]">
                  {selectedPayment.phone || selectedOrder?.phone || 'Phone N/A'}
                </p>
                {selectedOrder?.shippingAddress && (
                  <p className="text-[#666666] pt-1">{selectedOrder.shippingAddress}</p>
                )}
              </div>

              {selectedOrder?.items && (
                <div className="p-4 rounded-xl border border-[#E5E2DC] space-y-2">
                  <p className="font-display text-sm font-bold text-[#090909]">Order Items</p>
                  <div className="divide-y divide-[#E5E2DC]/60">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="py-2 flex items-center justify-between gap-2">
                        <span className="text-[#090909] font-medium">
                          {item.name} × {item.quantity}
                        </span>
                        <span className="font-semibold">
                          ₹{(Number(item.unitPrice) * Number(item.quantity)).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedPayment.status === 'VERIFICATION_PENDING' && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => {
                      setChecks({
                        bankVisible: false,
                        utrMatches: false,
                        amountMatches: false,
                        uniqueUtr: false,
                      });
                      setApproveOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve Payment
                  </button>
                  <button
                    onClick={() => setRejectOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" /> Reject Payment
                  </button>
                </div>
              )}
            </div>

            {/* Right: Secure Screenshot Viewer */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#090909]">Payment Screenshot</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                    className="p-1.5 rounded-lg border border-[#E5E2DC] hover:bg-[#F4F2EE] cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[11px] font-mono-meta px-1.5">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
                    className="p-1.5 rounded-lg border border-[#E5E2DC] hover:bg-[#F4F2EE] cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullscreen(!fullscreen)}
                    disabled={!screenshotUrl}
                    className="p-1.5 rounded-lg border border-[#E5E2DC] hover:bg-[#F4F2EE] disabled:opacity-40 cursor-pointer"
                    title="Full-size preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadScreenshot}
                    disabled={!screenshotUrl}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#090909] text-white text-[11px] font-medium hover:bg-[#2447E8] disabled:opacity-40 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E2DC] bg-[#F4F2EE] h-[360px] overflow-auto flex items-center justify-center p-3">
                {screenshotLoading ? (
                  <div className="flex flex-col items-center gap-2 text-xs text-[#666666]">
                    <Loader2 className="w-5 h-5 text-[#FF3193] animate-spin" />
                    Fetching secure screenshot...
                  </div>
                ) : screenshotError ? (
                  <div className="text-center space-y-2 text-xs text-rose-600 p-4">
                    <AlertCircle className="w-6 h-6 mx-auto" />
                    <p>{screenshotError}</p>
                  </div>
                ) : screenshotUrl ? (
                  <img
                    src={screenshotUrl}
                    alt="UPI Payment Screenshot"
                    style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                    className="max-h-full object-contain transition-transform duration-150 rounded-lg"
                  />
                ) : (
                  <p className="text-xs text-[#999999]">No screenshot attached.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Full-size Preview Modal */}
      <Modal
        isOpen={fullscreen && Boolean(screenshotUrl)}
        onClose={() => setFullscreen(false)}
        title={`Full-Size Screenshot — ${selectedPayment?.utr || ''}`}
        maxWidth="max-w-5xl"
      >
        <div className="flex justify-center bg-[#090909] rounded-xl p-4 max-h-[75vh] overflow-auto">
          <img
            src={screenshotUrl}
            alt="Full-size UPI screenshot"
            className="max-w-full object-contain"
          />
        </div>
      </Modal>

      {/* Approve Confirmation Modal */}
      <Modal
        isOpen={approveOpen}
        onClose={() => setApproveOpen(false)}
        title="Confirm Payment Approval"
        subtitle={`Verify UTR ${selectedPayment?.utr} for ₹${Number(
          selectedPayment?.amount || 0
        ).toLocaleString('en-IN')}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#555555]">
            Please confirm all four verification checks before marking this order as PAID:
          </p>

          <div className="space-y-2.5">
            {[
              {
                key: 'bankVisible',
                label: 'Transaction is visible in the actual merchant bank/UPI account.',
              },
              { key: 'utrMatches', label: 'UTR / Reference number matches the screenshot.' },
              {
                key: 'amountMatches',
                label: `Amount received matches ₹${Number(
                  selectedPayment?.amount || 0
                ).toLocaleString('en-IN')}.`,
              },
              { key: 'uniqueUtr', label: 'UTR has not been used for another order.' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F4F2EE] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checks[item.key]}
                  onChange={(e) => setChecks({ ...checks, [item.key]: e.target.checked })}
                  className="w-4 h-4 mt-0.5 accent-[#FF3193] cursor-pointer"
                />
                <span className="text-[#090909] font-medium">{item.label}</span>
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setApproveOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E2DC] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!allChecked || actionLoading}
              onClick={handleConfirmApprove}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-semibold cursor-pointer"
            >
              {actionLoading ? 'Approving...' : 'Confirm & Mark PAID'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject Payment Submission"
        subtitle={`Order ${selectedPayment?.orderId} · UTR ${selectedPayment?.utr}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-[#090909] mb-1">Rejection Reason *</label>
            <select
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E5E2DC] bg-white"
            >
              {REJECTION_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-[#090909] mb-1">
              Admin Note (Optional)
            </label>
            <textarea
              rows={3}
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="Add helpful context for the customer or audit log..."
              className="w-full px-3 py-2 rounded-xl border border-[#E5E2DC]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRejectOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E2DC] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-semibold cursor-pointer"
            >
              {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
