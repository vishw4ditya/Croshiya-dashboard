import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Grid,
  ShoppingBag,
  ShieldCheck,
  QrCode,
  CheckSquare,
  History,
  ChevronDown,
  Boxes,
  Sparkles,
  Users,
  Star,
  Tag,
  BarChart3,
  LayoutTemplate,
  Settings,
  HelpCircle,
  UserCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

const NAV_ITEMS = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/products', icon: Package },
  { label: 'Categories', to: '/categories', icon: Grid },
  { label: 'Orders', to: '/orders', icon: ShoppingBag },
  {
    label: 'Payments',
    to: '/payments/verification',
    icon: ShieldCheck,
    children: [
      { label: 'UPI Settings', to: '/payments/settings', icon: QrCode },
      { label: 'Payment Verification', to: '/payments/verification', icon: CheckSquare },
      { label: 'Payment History', to: '/payments/history', icon: History },
    ],
  },
  { label: 'Inventory', to: '/inventory', icon: Boxes },
  { label: 'Custom Orders', to: '/custom-orders', icon: Sparkles },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Reviews', to: '/reviews', icon: Star },
  { label: 'Discounts & Offers', to: '/discounts', icon: Tag },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'Website Content', to: '/website-content', icon: LayoutTemplate },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export default function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onOpenHelp,
  onLogout,
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { settings } = useStore();
  const [paymentsOpen, setPaymentsOpen] = useState(true);
  const storeName = settings?.storeName || 'KNOTÉ';

  const renderContent = (isMobile = false) => {
    const isCompact = !isMobile && collapsed;
    return (
      <div className="flex flex-col h-full bg-white border-r border-[#E5E2DC] select-none">
        {/* Top Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#E5E2DC] shrink-0">
          <button
            onClick={() => {
              navigate('/');
              if (isMobile) setMobileOpen(false);
            }}
            className="flex items-center gap-2.5 cursor-pointer overflow-hidden"
          >
            <div className="w-9 h-9 rounded-xl bg-[#090909] flex items-center justify-center shrink-0">
              <span className="font-display font-bold text-base text-[#FF3193]">
                {storeName.charAt(0).toUpperCase()}
              </span>
            </div>
            {!isCompact && (
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-bold text-lg tracking-tight text-[#090909] leading-none">
                    {storeName}
                  </span>
                  <span className="text-[9px] font-mono-meta uppercase px-1.5 py-0.5 rounded bg-[#F8C9DC]/60 text-[#090909] font-bold">
                    ADMIN
                  </span>
                </div>
                <p className="text-[10px] text-[#999999] mt-0.5">Crochet Studio</p>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg text-[#666666] hover:bg-[#F4F2EE] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-[#666666] hover:bg-[#F4F2EE] hover:text-[#090909] transition-colors cursor-pointer"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            if (item.children && !isCompact) {
              const isParentActive = pathname.startsWith('/payments');
              return (
                <div key={item.label} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setPaymentsOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      isParentActive
                        ? 'bg-[#F8C9DC]/50 text-[#090909] font-semibold'
                        : 'text-[#444444] hover:bg-[#F4F2EE] hover:text-[#090909]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0 text-[#FF3193]" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                        paymentsOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {paymentsOpen && (
                    <div className="pl-4 space-y-1">
                      {item.children.map((sub) => {
                        const SubIcon = sub.icon;
                        return (
                          <NavLink
                            key={sub.to}
                            to={sub.to}
                            onClick={() => isMobile && setMobileOpen(false)}
                            className={({ isActive }) =>
                              `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                                isActive
                                  ? 'bg-[#FF3193] text-white shadow-sm'
                                  : 'text-[#555555] hover:bg-[#F4F2EE] hover:text-[#090909]'
                              }`
                            }
                          >
                            <SubIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{sub.label}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => isMobile && setMobileOpen(false)}
                title={isCompact ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#FF3193] text-white shadow-sm'
                      : 'text-[#444444] hover:bg-[#F4F2EE] hover:text-[#090909]'
                  } ${isCompact ? 'justify-center px-2' : ''}`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isCompact && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Utility Links */}
        <div className="p-3 border-t border-[#E5E2DC] space-y-1 shrink-0">
          <button
            onClick={() => {
              onOpenHelp();
              if (isMobile) setMobileOpen(false);
            }}
            title={isCompact ? 'Help & Support' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#555555] hover:bg-[#F4F2EE] hover:text-[#090909] transition-colors cursor-pointer ${
              isCompact ? 'justify-center px-2' : ''
            }`}
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            {!isCompact && <span>Help & Support</span>}
          </button>

          <button
            onClick={() => {
              navigate('/settings');
              if (isMobile) setMobileOpen(false);
            }}
            title={isCompact ? 'Profile' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#555555] hover:bg-[#F4F2EE] hover:text-[#090909] transition-colors cursor-pointer ${
              isCompact ? 'justify-center px-2' : ''
            }`}
          >
            <UserCircle className="w-4 h-4 shrink-0" />
            {!isCompact && <span>Profile</span>}
          </button>

          <button
            onClick={onLogout}
            title={isCompact ? 'Logout' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer ${
              isCompact ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCompact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 250 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
        className="hidden lg:block fixed top-0 left-0 bottom-0 z-30 no-print"
      >
        {renderContent(false)}
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#090909]/50"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
              className="fixed top-0 left-0 bottom-0 w-68 z-10"
            >
              {renderContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
