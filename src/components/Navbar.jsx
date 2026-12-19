import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  LogOut,
  Menu as MenuIcon,
  X,
  ChevronDown,
  Bell,
  LayoutDashboard,
  UtensilsCrossed,
  Truck,
  Package,
  Ticket,
  Users,
  MapPin,
  ReceiptText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import { socket } from '../services/socket';

export default function Navbar() {
  const { user, isAdmin, isStaff, logout } = useAuth();
  const { cart, activeTable } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminDropdown, setAdminDropdown] = useState(false);
  const [newOrderCount, setNewOrderCount] = useState(0);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const isHome = pathname === '/';

  useEffect(() => {
    if (!isHome) {
      setScrolledPastHero(true);
      return;
    }
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > window.innerHeight * 0.78);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  useEffect(() => {
    if (!isStaff) {
      setNewOrderCount(0);
      return;
    }

    const fetchCount = () => {
      apiRequest('/orders/manage/new-count')
        .then((d) => setNewOrderCount(d.count || 0))
        .catch(() => {});
    };

    fetchCount();
    const onNewOrder = () => {
      fetchCount();
      showToast('🔔 Có đơn hàng mới vừa được đặt!', 'info');
    };
    const onOrderReady = (payload) => {
      showToast(`🥤 Món ${payload.tenMon} (${payload.tableName}) đã pha xong!`, 'success');
    };

    socket.on('order:new', onNewOrder);
    socket.on('order:ready', onOrderReady);
    socket.on('order:status', fetchCount);

    return () => {
      socket.off('order:new', onNewOrder);
      socket.off('order:ready', onOrderReady);
      socket.off('order:status', fetchCount);
    };
  }, [isStaff, showToast]);

  const handleLogout = () => {
    logout();
    showToast('Đã đăng xuất!', 'info');
    navigate('/login');
  };

  // On HomePage above the fold, AuraHeroSlider renders the signature transparent white Blendy nav
  if (isHome && !scrolledPastHero) {
    return null;
  }

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-full text-sm font-medium transition ${
      isActive
        ? 'bg-[#C2B0DC] text-[#231B2E] font-bold shadow-sm'
        : 'text-[#4B3D60] hover:text-[#231B2E] hover:bg-[#F4EFFA]'
    }`;

  return (
    <header
      className={`${
        isHome ? 'fixed top-0 inset-x-0 animate-fade-in' : 'sticky top-0'
      } z-50 bg-white/85 backdrop-blur-xl border-b border-[#ECE4F6] shadow-[0_6px_28px_rgba(60,40,80,0.06)]`}
    >
      {/* Top pastel utility bar */}
      <div className="bg-gradient-to-r from-[#C2B0DC]/30 via-[#F2AFC0]/25 to-[#B4D58A]/30 border-b border-[#ECE4F6]/80 text-xs">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[#4B3D60] flex items-center gap-2 font-medium">
            <span className="inline-block w-2 h-2 rounded-full bg-[#7BB347]" />
            <span>
              <strong className="text-[#231B2E]">Aura Cafe</strong> — Smoothies, Cà phê &amp; Trà trái
              cây tươi mỗi ngày
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 hover:opacity-80 transition font-semibold"
                >
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-[#231B2E] shadow-sm"
                    style={{ backgroundColor: user.rank?.rankColor || '#F3DA8A' }}
                  >
                    Hạng {user.rank?.rankName || 'Đồng'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/90 border border-[#E4D8F2] text-[#231B2E] font-bold">
                    {Number(user.diemTichLuy || 0).toLocaleString('vi-VN')} điểm
                  </span>
                  <span className="hidden sm:inline text-[#231B2E]">{user.tenDangNhap}</span>
                </Link>
                <Link
                  to="/orders"
                  className="text-[#4B3D60] hover:text-[#231B2E] font-semibold flex items-center gap-1"
                >
                  <ReceiptText className="w-3.5 h-3.5" /> Đơn của tôi
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" /> Đăng xuất
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/orders"
                  className="text-[#4B3D60] hover:text-[#231B2E] font-semibold flex items-center gap-1"
                >
                  <ReceiptText className="w-3.5 h-3.5" /> Tra cứu đơn
                </Link>
                <Link
                  to="/login"
                  className="rounded-full bg-[#231B2E] text-white px-3.5 py-1 font-semibold hover:bg-[#8E6BBF] transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="rounded-full border border-[#231B2E] text-[#231B2E] px-3.5 py-1 font-semibold hover:bg-[#231B2E] hover:text-white transition"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main pastel navigation bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="font-display text-3xl font-extrabold tracking-tight text-[#231B2E] leading-none">
            Aura Cafe
          </span>
          <span className="hidden sm:inline-block w-2.5 h-2.5 rounded-full bg-[#F2AFC0]" />
        </Link>

        {/* Center Navigation */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#FAF8FC] px-2.5 py-1.5 rounded-full border border-[#ECE4F6]">
          <NavLink to="/" end className={navLinkClass}>
            Trang chủ
          </NavLink>
          <NavLink to="/menu" className={navLinkClass}>
            Thực đơn
          </NavLink>
          <NavLink to="/tracking/latest" className={navLinkClass}>
            Theo dõi GPS
          </NavLink>
          {isStaff && (
            <>
              <NavLink to="/tables" className={navLinkClass}>
                Sơ đồ bàn
              </NavLink>
              <NavLink to="/kitchen" className={navLinkClass}>
                Bếp Realtime
              </NavLink>
              <NavLink to="/shipper" className={navLinkClass}>
                Shipper
              </NavLink>
            </>
          )}

          {isStaff && (
            <div className="relative">
              <button
                onClick={() => setAdminDropdown((v) => !v)}
                className="px-3.5 py-2 rounded-full text-sm font-bold text-[#231B2E] hover:bg-[#F2AFC0]/40 flex items-center gap-1 transition"
              >
                Quản trị
                {newOrderCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold animate-pulse">
                    {newOrderCount}
                  </span>
                )}
                <ChevronDown className="w-4 h-4" />
              </button>

              {adminDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setAdminDropdown(false)} />
                  <div className="absolute right-0 mt-3 w-56 rounded-3xl bg-white shadow-2xl border border-[#ECE4F6] py-2 z-50 text-sm">
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setAdminDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F5F0FA] text-[#231B2E]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#8E6BBF]" /> Dashboard Thống kê
                    </Link>
                    <Link
                      to="/admin/orders"
                      onClick={() => setAdminDropdown(false)}
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-[#F5F0FA] text-[#231B2E]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Truck className="w-4 h-4 text-[#8E6BBF]" /> Đơn giao hàng
                      </span>
                      {newOrderCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-xs font-bold">
                          {newOrderCount}
                        </span>
                      )}
                    </Link>
                    {isAdmin && (
                      <>
                        <Link
                          to="/admin/menu"
                          onClick={() => setAdminDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F5F0FA] text-[#231B2E]"
                        >
                          <UtensilsCrossed className="w-4 h-4 text-[#8E6BBF]" /> Quản lý Thực đơn
                        </Link>
                        <Link
                          to="/admin/inventory"
                          onClick={() => setAdminDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F5F0FA] text-[#231B2E]"
                        >
                          <Package className="w-4 h-4 text-[#8E6BBF]" /> Kho &amp; Công thức
                        </Link>
                        <Link
                          to="/admin/coupons"
                          onClick={() => setAdminDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F5F0FA] text-[#231B2E]"
                        >
                          <Ticket className="w-4 h-4 text-[#8E6BBF]" /> Mã khuyến mãi
                        </Link>
                        <Link
                          to="/admin/users"
                          onClick={() => setAdminDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F5F0FA] text-[#231B2E]"
                        >
                          <Users className="w-4 h-4 text-[#8E6BBF]" /> Người dùng
                        </Link>
                        <Link
                          to="/admin/gps"
                          onClick={() => setAdminDropdown(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F5F0FA] text-[#231B2E]"
                        >
                          <MapPin className="w-4 h-4 text-[#8E6BBF]" /> Bản đồ GPS Admin
                        </Link>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {isStaff && newOrderCount > 0 && (
            <Link
              to="/admin/orders"
              className="relative p-2.5 rounded-full bg-[#FDF0F4] text-rose-600 border border-[#F2AFC0] hover:bg-[#F2AFC0]/40 transition"
              title="Đơn giao hàng mới"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {newOrderCount}
              </span>
            </Link>
          )}

          <Link
            to="/cart"
            className="flex items-center gap-2 rounded-full bg-[#231B2E] px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#8E6BBF] transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">
              {activeTable > 0 ? `Bàn #${activeTable}` : 'Giỏ hàng'}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#F3DA8A] text-[#231B2E] text-xs font-extrabold">
              {cart.totalCount || 0}
            </span>
          </Link>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-2xl border border-[#E4D8F2] bg-white text-[#231B2E]"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#231B2E] text-white px-4 py-4 space-y-1.5 border-t border-white/10">
          {[
            { to: '/', label: 'Trang chủ' },
            { to: '/menu', label: 'Thực đơn' },
            { to: '/cart', label: 'Giỏ hàng & Thanh toán' },
            { to: '/orders', label: 'Đơn hàng của tôi' },
            { to: '/tracking/latest', label: 'Theo dõi GPS' },
            ...(isStaff
              ? [
                  { to: '/tables', label: 'Sơ đồ bàn POS' },
                  { to: '/kitchen', label: 'Màn hình Bếp Realtime' },
                  { to: '/shipper', label: 'Shipper GPS' },
                  { to: '/admin/dashboard', label: 'Dashboard Thống kê' },
                  { to: '/admin/orders', label: 'Quản lý Đơn giao hàng' },
                ]
              : []),
            ...(isAdmin
              ? [
                  { to: '/admin/menu', label: 'Quản lý Thực đơn' },
                  { to: '/admin/inventory', label: 'Kho & Công thức' },
                  { to: '/admin/coupons', label: 'Mã khuyến mãi' },
                  { to: '/admin/users', label: 'Quản lý Người dùng' },
                  { to: '/admin/gps', label: 'Bản đồ GPS Admin' },
                ]
              : []),
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-2xl text-sm font-medium hover:bg-white/10 hover:text-[#F2AFC0]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
