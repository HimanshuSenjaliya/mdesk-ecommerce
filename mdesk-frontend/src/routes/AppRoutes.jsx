import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import StoreLayout from '../layouts/StoreLayout';
import ContactsPage from '../pages/admin/ContactsPage';
import CouponsPage from '../pages/admin/CouponsPage';
import DiscountOffersPage from '../pages/admin/DiscountOffersPage';
import InvoicesPage from '../pages/admin/InvoicesPage';
import OrdersPage from '../pages/admin/OrdersPage';
import PaymentTermsPage from '../pages/admin/PaymentTermsPage';
import ProductsPage from '../pages/admin/ProductsPage';
import ReportsPage from '../pages/admin/ReportsPage';
import SettingsPage from '../pages/admin/SettingsPage';
import AccountPage from '../pages/store/AccountPage';
import CartPage from '../pages/store/CartPage';
import LoginPage from '../pages/store/LoginPage';
import ProductPage from '../pages/store/ProductPage';
import ShopPage from '../pages/store/ShopPage';
import SignupPage from '../pages/store/SignupPage';
import ProtectedRoute from './ProtectedRoute';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route index element={<ShopPage />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route
          path="account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route
        path="admin"
        element={
          <ProtectedRoute role="internal">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="products" replace />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="sale-orders" element={<OrdersPage kind="sale" />} />
        <Route
          path="purchase-orders"
          element={<OrdersPage kind="purchase" />}
        />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="payment-terms" element={<PaymentTermsPage />} />
        <Route path="offers" element={<DiscountOffersPage />} />
        <Route path="coupons" element={<CouponsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
