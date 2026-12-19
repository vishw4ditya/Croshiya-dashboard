import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import AddProduct from './pages/AddProduct';
import EditProduct from './pages/EditProduct';
import Categories from './pages/Categories';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import UpiSettings from './pages/UpiSettings';
import PaymentVerification from './pages/PaymentVerification';
import PaymentHistory from './pages/PaymentHistory';
import Inventory from './pages/Inventory';
import CustomOrders from './pages/CustomOrders';
import Customers from './pages/Customers';
import Reviews from './pages/Reviews';
import Discounts from './pages/Discounts';
import Analytics from './pages/Analytics';
import WebsiteContent from './pages/WebsiteContent';
import Settings from './pages/Settings';

function AppRoutes() {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F4F2EE] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-[#FF3193] animate-spin" />
        <p className="text-xs font-mono-meta uppercase text-[#666666]">
          Checking KNOTÉ Admin session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <StoreProvider>
      <BrowserRouter>
        <DashboardLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/new" element={<AddProduct />} />
            <Route path="/products/edit/:id" element={<EditProduct />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
            <Route path="/payments" element={<Navigate to="/payments/verification" replace />} />
            <Route path="/payments/settings" element={<UpiSettings />} />
            <Route path="/payments/verification" element={<PaymentVerification />} />
            <Route path="/payments/history" element={<PaymentHistory />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/custom-orders" element={<CustomOrders />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/discounts" element={<Discounts />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/website-content" element={<WebsiteContent />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DashboardLayout>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
