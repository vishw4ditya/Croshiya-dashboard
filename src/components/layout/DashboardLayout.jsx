import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import ToastContainer from '../common/ToastContainer';
import Modal from '../common/Modal';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const { pathname } = useLocation();
  const { addToast, resetDemoData } = useStore();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      addToast('Failed to sign out', 'info');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#090909]">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onOpenHelp={() => setHelpOpen(true)}
        onLogout={handleLogout}
      />

      <div
        className={`transition-all duration-200 min-h-screen flex flex-col ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-[250px]'
        }`}
      >
        <Topbar onOpenMobileMenu={() => setMobileOpen(true)} onLogout={handleLogout} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <ToastContainer />

      <Modal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="KNOTÉ Admin Support"
        subtitle="Studio operations guide & demo controls"
      >
        <div className="space-y-4 text-sm text-[#444444]">
          <p>
            Welcome to the <strong className="text-[#090909]">KNOTÉ Admin Dashboard</strong>. All changes
            you make (products, orders, inventory, custom quotations, and storefront content) are saved
            locally in your browser.
          </p>
          <div className="p-4 rounded-xl bg-[#F4F2EE] space-y-1.5 text-xs">
            <p className="font-semibold text-[#090909]">Quick Shortcuts</p>
            <p>• Use the top search bar to jump to any product, order, or customer.</p>
            <p>• Click any order ID to view its timeline and print an invoice.</p>
            <p>• Use Custom Orders to calculate material + labour quotes.</p>
          </div>
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => {
                resetDemoData();
                setHelpOpen(false);
              }}
              className="px-4 py-2 rounded-xl border border-[#E5E2DC] text-xs font-medium text-[#090909] hover:bg-[#F4F2EE] cursor-pointer"
            >
              Reset Demo Data
            </button>
            <button
              onClick={() => setHelpOpen(false)}
              className="px-4 py-2 rounded-xl bg-[#FF3193] text-white text-xs font-semibold hover:bg-[#e0247f] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
