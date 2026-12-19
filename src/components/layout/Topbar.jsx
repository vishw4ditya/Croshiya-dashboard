import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Menu,
  Plus,
  Search,
  Package,
  ShoppingBag,
  Tag,
  Sparkles,
  Check,
  Calendar,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';

const ROUTE_TITLES = {
  '/': { title: 'Overview', breadcrumb: 'Dashboard / Overview' },
  '/products': { title: 'Products', breadcrumb: 'Dashboard / Products' },
  '/products/new': { title: 'Add New Product', breadcrumb: 'Dashboard / Products / New' },
  '/categories': { title: 'Categories', breadcrumb: 'Dashboard / Categories' },
  '/orders': { title: 'Orders', breadcrumb: 'Dashboard / Orders' },
  '/payments': { title: 'Payment Verification', breadcrumb: 'Dashboard / Payments / Verification' },
  '/payments/settings': { title: 'UPI Payment Settings', breadcrumb: 'Dashboard / Payments / UPI Settings' },
  '/payments/verification': { title: 'Payment Verification', breadcrumb: 'Dashboard / Payments / Verification' },
  '/payments/history': { title: 'Payment History', breadcrumb: 'Dashboard / Payments / History' },
  '/inventory': { title: 'Inventory', breadcrumb: 'Dashboard / Inventory' },
  '/custom-orders': { title: 'Custom Crochet Orders', breadcrumb: 'Dashboard / Custom Orders' },
  '/customers': { title: 'Customers', breadcrumb: 'Dashboard / Customers' },
  '/reviews': { title: 'Reviews', breadcrumb: 'Dashboard / Reviews' },
  '/discounts': { title: 'Discounts & Offers', breadcrumb: 'Dashboard / Discounts' },
  '/analytics': { title: 'Analytics', breadcrumb: 'Dashboard / Analytics' },
  '/website-content': { title: 'Website Content', breadcrumb: 'Dashboard / Website Content' },
  '/settings': { title: 'Settings', breadcrumb: 'Dashboard / Settings' },
};

export default function Topbar({ onOpenMobileMenu, onLogout }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { products, orders, customers, notifications, markAllNotificationsRead, settings } = useStore();
  const { user, adminProfile } = useAuth();

  const adminName = adminProfile?.name || user?.displayName || settings.adminProfile.name || 'Admin';
  const adminEmail = adminProfile?.email || user?.email || settings.adminProfile.email;
  const adminAvatar = adminProfile?.avatar || settings.adminProfile.avatar;

  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notifRef = useRef(null);
  const quickRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
      if (quickRef.current && !quickRef.current.contains(e.target)) setShowQuickAdd(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  let meta = ROUTE_TITLES[pathname];
  if (!meta) {
    if (pathname.startsWith('/products/edit/')) {
      meta = { title: 'Edit Product', breadcrumb: 'Dashboard / Products / Edit' };
    } else if (pathname.startsWith('/orders/')) {
      meta = { title: 'Order Details', breadcrumb: 'Dashboard / Orders / Details' };
    } else {
      meta = { title: 'Dashboard', breadcrumb: 'Dashboard' };
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  const q = searchQuery.trim().toLowerCase();
  const searchResults = q
    ? [
        ...products
          .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
          .slice(0, 3)
          .map((p) => ({ type: 'Product', label: p.name, sub: p.sku, to: `/products/edit/${p.id}` })),
        ...orders
          .filter((o) => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q))
          .slice(0, 3)
          .map((o) => ({ type: 'Order', label: o.id, sub: o.customerName, to: `/orders/${o.id}` })),
        ...customers
          .filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
          .slice(0, 2)
          .map((c) => ({ type: 'Customer', label: c.name, sub: c.email, to: '/customers' })),
      ]
    : [];

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E5E2DC] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
      {/* Left: Mobile toggle + Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl border border-[#E5E2DC] text-[#090909] hover:bg-[#F4F2EE] cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="font-display text-base sm:text-lg font-bold text-[#090909] truncate leading-tight">
            {meta.title}
          </h1>
          <p className="text-[11px] font-mono-meta text-[#999999] truncate hidden sm:block">
            {meta.breadcrumb}
          </p>
        </div>
      </div>

      {/* Center: Global Search */}
      <div className="relative flex-1 max-w-md hidden md:block">
        <Search className="w-4 h-4 text-[#999999] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products, orders, customers..."
          className="w-full pl-9 pr-4 py-2 text-xs bg-[#F4F2EE] border border-transparent focus:bg-white focus:border-[#FF3193] rounded-xl text-[#090909] placeholder:text-[#999999] focus:outline-none transition-colors"
        />

        {q && (
          <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E5E2DC] rounded-xl shadow-lg overflow-hidden z-30">
            {searchResults.length === 0 ? (
              <div className="p-4 text-xs text-[#999999] text-center">No matches for "{searchQuery}"</div>
            ) : (
              searchResults.map((res, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    navigate(res.to);
                    setSearchQuery('');
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-[#F4F2EE] flex items-center justify-between gap-2 border-b last:border-b-0 border-[#E5E2DC]/60 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#090909]">{res.label}</p>
                    <p className="text-[11px] text-[#666666]">{res.sub}</p>
                  </div>
                  <span className="text-[10px] font-mono-meta uppercase px-2 py-0.5 rounded bg-[#F8C9DC]/50 text-[#090909]">
                    {res.type}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F2EE] text-[11px] font-mono-meta text-[#555555]">
          <Calendar className="w-3.5 h-3.5 text-[#2447E8]" />
          <span>{todayFormatted}</span>
        </div>

        {/* Quick Add */}
        <div className="relative" ref={quickRef}>
          <button
            onClick={() => setShowQuickAdd(!showQuickAdd)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick Add</span>
          </button>

          <AnimatePresence>
            {showQuickAdd && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="absolute right-0 top-full mt-2 w-52 bg-white border border-[#E5E2DC] rounded-xl shadow-lg p-1.5 z-30"
              >
                <button
                  onClick={() => {
                    navigate('/products/new');
                    setShowQuickAdd(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#090909] hover:bg-[#F4F2EE] rounded-lg cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5 text-[#FF3193]" /> New Product
                </button>
                <button
                  onClick={() => {
                    navigate('/discounts');
                    setShowQuickAdd(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#090909] hover:bg-[#F4F2EE] rounded-lg cursor-pointer"
                >
                  <Tag className="w-3.5 h-3.5 text-[#2447E8]" /> Create Offer
                </button>
                <button
                  onClick={() => {
                    navigate('/custom-orders');
                    setShowQuickAdd(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#090909] hover:bg-[#F4F2EE] rounded-lg cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FF3193]" /> Custom Requests
                </button>
                <button
                  onClick={() => {
                    navigate('/orders');
                    setShowQuickAdd(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#090909] hover:bg-[#F4F2EE] rounded-lg cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#090909]" /> View Orders
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative p-2 rounded-xl border border-[#E5E2DC] text-[#090909] hover:bg-[#F4F2EE] transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF3193] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="absolute right-0 top-full mt-2 w-80 bg-white border border-[#E5E2DC] rounded-xl shadow-lg overflow-hidden z-30"
              >
                <div className="px-4 py-3 border-b border-[#E5E2DC] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#090909]">Notifications</span>
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] text-[#2447E8] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" /> Mark all read
                  </button>
                </div>
                <div className="divide-y divide-[#E5E2DC]/60 max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-3 text-xs ${n.read ? 'bg-white' : 'bg-[#F8C9DC]/20'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-[#090909]">{n.title}</p>
                        <span className="text-[10px] text-[#999999]">{n.time}</span>
                      </div>
                      <p className="text-[#666666] mt-0.5">{n.desc}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 p-1 pr-2.5 rounded-xl border border-[#E5E2DC] hover:bg-[#F4F2EE] transition-colors cursor-pointer"
          >
            <img
              src={adminAvatar}
              alt={adminName}
              className="w-7 h-7 rounded-lg object-cover"
            />
            <span className="hidden sm:inline text-xs font-medium text-[#090909]">
              {adminName.split(' ')[0]}
            </span>
          </button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#E5E2DC] rounded-xl shadow-lg p-2 z-30"
              >
                <div className="px-3 py-2 border-b border-[#E5E2DC] mb-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#090909] truncate">{adminName}</p>
                    <span className="text-[9px] font-mono-meta uppercase px-1.5 py-0.5 rounded bg-[#F8C9DC]/60 text-[#090909] font-bold">
                      {adminProfile?.role || 'admin'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#666666] truncate mt-0.5">{adminEmail}</p>
                </div>
                <button
                  onClick={() => {
                    navigate('/settings');
                    setShowProfile(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-[#090909] hover:bg-[#F4F2EE] rounded-lg cursor-pointer"
                >
                  Store Settings
                </button>
                <button
                  onClick={() => {
                    setShowProfile(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                >
                  Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
