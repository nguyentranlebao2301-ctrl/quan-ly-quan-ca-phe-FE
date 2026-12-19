import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatbotWidget from './components/ChatbotWidget';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import DrinkDetailPage from './pages/DrinkDetailPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import TrackingPage from './pages/TrackingPage';
import { LoginPage, RegisterPage, ForgotPage, ProfilePage } from './pages/AuthPages';

import TablesPage from './pages/TablesPage';
import KitchenPage from './pages/KitchenPage';
import ShipperPage from './pages/ShipperPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminMenuPage from './pages/AdminMenuPage';
import AdminInventoryPage from './pages/AdminInventoryPage';
import AdminCouponsPage from './pages/AdminCouponsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminGpsPage from './pages/AdminGpsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* Public / Customer */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/menu" element={<MenuPage />} />
                  <Route path="/menu/:id" element={<DrinkDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/tracking/:id" element={<TrackingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot" element={<ForgotPage />} />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Staff & Operations */}
                  <Route
                    path="/tables"
                    element={
                      <ProtectedRoute roles={['Admin', 'Employee']}>
                        <TablesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/kitchen"
                    element={
                      <ProtectedRoute roles={['Admin', 'Employee']}>
                        <KitchenPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/shipper"
                    element={
                      <ProtectedRoute roles={['Admin', 'Employee']}>
                        <ShipperPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin & Management */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute roles={['Admin', 'Employee']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/orders"
                    element={
                      <ProtectedRoute roles={['Admin', 'Employee']}>
                        <AdminOrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/menu"
                    element={
                      <ProtectedRoute roles={['Admin']}>
                        <AdminMenuPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/inventory"
                    element={
                      <ProtectedRoute roles={['Admin']}>
                        <AdminInventoryPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/coupons"
                    element={
                      <ProtectedRoute roles={['Admin']}>
                        <AdminCouponsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/users"
                    element={
                      <ProtectedRoute roles={['Admin']}>
                        <AdminUsersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/gps"
                    element={
                      <ProtectedRoute roles={['Admin']}>
                        <AdminGpsPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <ChatbotWidget />
            </div>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

