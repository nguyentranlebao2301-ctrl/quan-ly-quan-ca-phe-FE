import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Minus,
  Trash2,
  Ticket,
  Award,
  ShoppingBag,
  Truck,
  Store,
  PackageCheck,
  QrCode,
  CheckCircle2,
  X,
} from 'lucide-react';
import { apiRequest, formatVND, getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CartPage() {
  const { user, refreshUser } = useAuth();
  const { cart, activeTable, selectTable, updateItemQty, removeItem, refreshCart } = useCart();
  const { showToast } = useToast();

  const isCustomer = user?.vaiTro === 'Customer';

  const [loaiDonHang, setLoaiDonHang] = useState(activeTable > 0 ? 'Tại quán' : 'Giao hàng');
  const [attachTableId, setAttachTableId] = useState('');
  const [emptyTables, setEmptyTables] = useState([]);
  const [diaChi, setDiaChi] = useState(user?.diaChi || '');
  const [soDienThoai, setSoDienThoai] = useState(user?.soDienThoai || '');

  const [couponCode, setCouponCode] = useState('');
  const [publicCoupons, setPublicCoupons] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [diemSuDung, setDiemSuDung] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  useEffect(() => {
    if (activeTable > 0) {
      setLoaiDonHang('Tại quán');
    }
  }, [activeTable]);

  useEffect(() => {
    if (user) {
      if (!diaChi && user.diaChi) setDiaChi(user.diaChi);
      if (!soDienThoai && user.soDienThoai) setSoDienThoai(user.soDienThoai);
    }
  }, [user]);

  useEffect(() => {
    apiRequest('/coupons/public')
      .then(setPublicCoupons)
      .catch(() => {});
  }, []);

  // Load empty tables if user chooses "Tại quán" without an active POS table
  useEffect(() => {
    if (activeTable === 0 && loaiDonHang === 'Tại quán') {
      apiRequest('/tables')
        .then((list) => setEmptyTables(list.filter((t) => t.trangThai === '0')))
        .catch(() => {});
    }
  }, [activeTable, loaiDonHang]);

  const subtotal = Number(cart.subtotal || 0);

  // Re-validate applied coupon whenever cart subtotal changes so UI discount is never stale
  useEffect(() => {
    if (!appliedCoupon?.code) return;
    if (subtotal <= 0) {
      setAppliedCoupon(null);
      return;
    }
    let cancelled = false;
    apiRequest(
      `/coupons/check?code=${encodeURIComponent(appliedCoupon.code)}&totalAmount=${subtotal}`
    )
      .then((res) => {
        if (cancelled) return;
        if (res.success) {
          setAppliedCoupon(res);
        } else {
          setAppliedCoupon(null);
          showToast(`Đã gỡ mã ${appliedCoupon.code}: ${res.message}`, 'info');
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [subtotal]);

  const vat = Math.round(subtotal * 0.1);
  const phiShip = loaiDonHang === 'Giao hàng' && activeTable === 0 ? 15000 : 0;
  const rankDiscount = isCustomer ? Math.round(subtotal * (user.rank?.discountRate || 0)) : 0;
  const couponDiscount = appliedCoupon ? Number(appliedCoupon.discountAmount || 0) : 0;

  const beforePoints = Math.max(0, subtotal + vat + phiShip - rankDiscount - couponDiscount);
  const maxPoints = isCustomer ? Number(user.diemTichLuy || 0) : 0;
  const maxUsablePoints = Math.min(maxPoints, Math.ceil(beforePoints / 10));
  const safePoints = Math.max(0, Math.min(Number(diemSuDung) || 0, maxUsablePoints));
  const pointsDiscount = safePoints * 10;

  const finalTotal = Math.max(0, beforePoints - pointsDiscount);

  const handleCheckCoupon = async (codeOverride) => {
    const codeToTry = (codeOverride ?? couponCode).trim();
    if (!codeToTry) return;
    setCouponCode(codeToTry);
    try {
      const res = await apiRequest(
        `/coupons/check?code=${encodeURIComponent(codeToTry)}&totalAmount=${subtotal}`
      );
      if (res.success) {
        setAppliedCoupon(res);
        showToast(res.message, 'success');
      } else {
        setAppliedCoupon(null);
        showToast(res.message, 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCheckout = async (payImmediately = false) => {
    const effectiveType = activeTable > 0 ? 'Tại quán' : loaiDonHang;
    if (effectiveType === 'Giao hàng' && !diaChi.trim()) {
      showToast('Vui lòng nhập địa chỉ giao hàng!', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/orders/checkout', {
        method: 'POST',
        body: {
          maBan: activeTable,
          attachTableId: activeTable === 0 && effectiveType === 'Tại quán' ? Number(attachTableId) || 0 : 0,
          loaiDonHang: effectiveType,
          diaChi,
          soDienThoai,
          phiShip,
          maKhuyenMai: appliedCoupon?.code || '',
          diemSuDung: safePoints,
          payImmediately,
        },
      });
      showToast(res.message, 'success');
      setCompletedOrder(res.order);
      setAppliedCoupon(null);
      setCouponCode('');
      setDiemSuDung(0);
      if (activeTable > 0 && payImmediately) selectTable(0);
      await refreshCart();
      if (user) await refreshUser();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmPaymentNow = async (maHoaDon) => {
    try {
      const res = await apiRequest(`/orders/${maHoaDon}/confirm-payment`, { method: 'POST' });
      showToast(res.message, 'success');
      setCompletedOrder((prev) => (prev ? { ...prev, trangThai: 'Đã thanh toán' } : prev));
      selectTable(0);
      await refreshCart();
      if (user) await refreshUser();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (completedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="aura-card p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#B4D58A]/40 text-[#3F6B1E] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#231B2E]">
              Đặt hàng thành công! #{completedOrder.maHoaDon}
            </h1>
            <p className="text-sm text-[#7D6B94] mt-1">
              Hình thức: <strong>{completedOrder.loaiDonHang}</strong> • Trạng thái:{' '}
              <strong className="text-[#8E6BBF]">{completedOrder.trangThai}</strong>
            </p>
          </div>

          <div className="bg-[#F5F0FA] rounded-2xl p-4 text-sm border border-[#E4D8F2] flex justify-between items-center">
            <span className="text-[#4B3D60]">Tổng thanh toán (đã gồm VAT 10%):</span>
            <span className="font-extrabold text-xl text-[#231B2E]">
              {formatVND(completedOrder.tongTien)}
            </span>
          </div>

          {completedOrder.trangThai !== 'Đã thanh toán' && (
            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-[#4B3D60] flex items-center justify-center gap-1.5">
                <QrCode className="w-4 h-4 text-[#8E6BBF]" /> Quét mã QR thanh toán nhanh
              </p>
              <img
                src="/images/qr-thanh-toan.jpg"
                alt="QR Thanh toán Aura Cafe"
                className="w-52 mx-auto rounded-3xl border border-[#ECE4F6] shadow-sm"
              />
              <button
                onClick={() => handleConfirmPaymentNow(completedOrder.maHoaDon)}
                className="aura-btn-amber w-full py-3"
              >
                Xác nhận đã thanh toán &amp; Tích điểm
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-3 justify-center pt-2">
            {completedOrder.loaiDonHang === 'Giao hàng' && (
              <Link to={`/tracking/${completedOrder.maHoaDon}`} className="aura-btn-primary">
                Theo dõi GPS đơn hàng
              </Link>
            )}
            <Link to="/orders" className="aura-btn-amber">
              Xem lịch sử đơn
            </Link>
            <Link
              to="/menu"
              onClick={() => setCompletedOrder(null)}
              className="px-5 py-2.5 rounded-full border border-[#E4D8F2] text-sm font-semibold hover:bg-[#F5F0FA]"
            >
              Tiếp tục đặt món
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#231B2E]">
            {activeTable > 0 ? `Hóa đơn Bàn #${activeTable}` : 'Giỏ hàng & Thanh toán'}
          </h1>
          <p className="text-sm text-[#7D6B94]">
            Kiểm tra món, áp mã giảm giá hoặc đổi điểm thành viên trước khi xác nhận.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeTable > 0 && (
            <button
              onClick={() => selectTable(0)}
              className="text-xs font-bold text-[#7D6B94] hover:text-[#231B2E] flex items-center gap-1"
            >
              <X className="w-4 h-4" /> Đổi sang đơn Online / Mang đi
            </button>
          )}
          <Link to="/menu" className="text-sm font-bold text-[#8E6BBF] hover:underline">
            + Thêm món khác
          </Link>
        </div>
      </div>

      {!cart.items || cart.items.length === 0 ? (
        <div className="aura-card p-12 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-[#C2B0DC] mx-auto" />
          <h2 className="font-display text-2xl font-extrabold text-[#231B2E]">
            Giỏ hàng của bạn đang trống
          </h2>
          <p className="text-sm text-[#7D6B94]">
            Hãy chọn cho mình một ly đồ uống tươi mát chuẩn vị Aura Cafe nhé!
          </p>
          <Link to="/menu" className="aura-btn-primary">
            Mở thực đơn ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <div key={item.maChiTiet} className="aura-card p-4 flex gap-4 items-center">
                <img
                  src={getImageUrl(item.hinhAnh)}
                  alt={item.tenMon}
                  className="w-20 h-20 rounded-2xl object-cover shrink-0 bg-[#F5F0FA]"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#231B2E]">{item.tenMon}</h3>
                  <p className="text-xs text-[#7D6B94] mt-0.5">{item.ghiChu}</p>
                  <p className="text-sm font-extrabold text-[#8E6BBF] mt-1">
                    {formatVND(item.donGia)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateItemQty(item.maChiTiet, -1)}
                    className="w-8 h-8 rounded-full border border-[#E4D8F2] flex items-center justify-center hover:bg-[#F5F0FA]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center font-bold text-sm">{item.soLuong}</span>
                  <button
                    onClick={() => updateItemQty(item.maChiTiet, 1)}
                    className="w-8 h-8 rounded-full border border-[#E4D8F2] flex items-center justify-center hover:bg-[#F5F0FA]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => removeItem(item.maChiTiet)}
                    className="ml-2 p-2 text-rose-500 hover:bg-rose-50 rounded-xl"
                    title="Xóa món"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Order Type */}
            <div className="aura-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-extrabold text-lg text-[#231B2E]">
                  Hình thức nhận hàng
                </h3>
                {activeTable > 0 && (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F3DA8A]/60 text-[#231B2E]">
                    Đang phục vụ Bàn #{activeTable}
                  </span>
                )}
              </div>

              {activeTable === 0 ? (
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { value: 'Tại quán', label: 'Tại quán', icon: Store },
                    { value: 'Mang đi', label: 'Mang đi', icon: PackageCheck },
                    { value: 'Giao hàng', label: 'Giao hàng', icon: Truck },
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setLoaiDonHang(value)}
                      className={`p-3 rounded-2xl border text-xs sm:text-sm font-bold flex flex-col items-center gap-1.5 transition ${
                        loaiDonHang === value
                          ? 'bg-[#231B2E] text-white border-[#231B2E]'
                          : 'bg-[#FAF8FC] text-[#4B3D60] border-[#E4D8F2] hover:border-[#C2B0DC]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#7D6B94]">
                  Hóa đơn đang gắn trực tiếp với <strong>Bàn #{activeTable}</strong> (Tại quán). Nếu
                  muốn đặt Mang đi / Giao hàng, bấm <em>"Đổi sang đơn Online"</em> ở góc trên.
                </p>
              )}

              {activeTable === 0 && loaiDonHang === 'Tại quán' && (
                <div>
                  <label className="text-xs font-bold text-[#7D6B94] block mb-1">
                    Chọn bàn trống (tùy chọn)
                  </label>
                  <select
                    value={attachTableId}
                    onChange={(e) => setAttachTableId(e.target.value)}
                    className="aura-input"
                  >
                    <option value="">-- Ngồi tự do / Gọi tại quầy --</option>
                    {emptyTables.map((t) => (
                      <option key={t.maBan} value={t.maBan}>
                        {t.tenBan} (Trống)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeTable === 0 && loaiDonHang === 'Giao hàng' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-xs font-bold text-[#7D6B94] block mb-1">
                      Địa chỉ giao hàng *
                    </label>
                    <input
                      type="text"
                      value={diaChi}
                      onChange={(e) => setDiaChi(e.target.value)}
                      placeholder="Số nhà, đường, quận..."
                      className="aura-input"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#7D6B94] block mb-1">
                      Số điện thoại nhận hàng
                    </label>
                    <input
                      type="text"
                      value={soDienThoai}
                      onChange={(e) => setSoDienThoai(e.target.value)}
                      placeholder="0909..."
                      className="aura-input"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="aura-card p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#231B2E] flex items-center gap-2">
                <Ticket className="w-4 h-4 text-[#8E6BBF]" /> Mã khuyến mãi
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Nhập mã (vd: AURA10)"
                  className="aura-input py-2 text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={() => handleCheckCoupon()}
                  className="aura-btn-amber px-4 py-2 shrink-0 text-xs"
                >
                  Áp dụng
                </button>
              </div>
              {publicCoupons.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {publicCoupons.map((c) => (
                    <button
                      key={c.maKM}
                      type="button"
                      onClick={() => handleCheckCoupon(c.code)}
                      className="text-[11px] px-3 py-1 rounded-full bg-[#F5F0FA] border border-[#E4D8F2] text-[#231B2E] hover:bg-[#C2B0DC]/40 font-bold"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              )}
              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                  <span>
                    ✓ Đang áp dụng {appliedCoupon.code} (-{formatVND(appliedCoupon.discountAmount)})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponCode('');
                    }}
                    className="text-rose-500 hover:underline"
                  >
                    Gỡ
                  </button>
                </div>
              )}
            </div>

            {isCustomer && (
              <div className="aura-card p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[#231B2E] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#8E6BBF]" /> Điểm thưởng &amp; Hạng
                  </h3>
                  <span className="text-xs font-bold text-[#8E6BBF]">
                    {maxPoints.toLocaleString('vi-VN')} điểm
                  </span>
                </div>
                <p className="text-xs text-[#7D6B94]">
                  Hạng <strong>{user.rank?.rankName}</strong> giảm tự động{' '}
                  <strong>{Math.round((user.rank?.discountRate || 0) * 100)}%</strong>. Đổi điểm:
                  1.000 điểm = 10.000đ (tối đa {maxUsablePoints.toLocaleString('vi-VN')} điểm cho đơn
                  này).
                </p>
                <input
                  type="number"
                  min={0}
                  max={maxUsablePoints}
                  step={100}
                  value={diemSuDung}
                  onChange={(e) => setDiemSuDung(e.target.value)}
                  className="aura-input py-2 text-sm"
                  placeholder="Nhập số điểm muốn dùng..."
                />
              </div>
            )}

            <div className="rounded-[2rem] p-6 space-y-3 bg-[#231B2E] text-white shadow-xl">
              <h3 className="font-display font-extrabold text-xl text-[#F2AFC0]">
                Tổng kết đơn hàng
              </h3>
              <div className="space-y-2 text-sm text-[#D7CDE4]">
                <div className="flex justify-between">
                  <span>Tạm tính ({cart.totalCount} món)</span>
                  <span>{formatVND(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Thuế VAT (10%)</span>
                  <span>{formatVND(vat)}</span>
                </div>
                {phiShip > 0 && (
                  <div className="flex justify-between">
                    <span>Phí giao hàng</span>
                    <span>{formatVND(phiShip)}</span>
                  </div>
                )}
                {rankDiscount > 0 && (
                  <div className="flex justify-between text-[#B4D58A]">
                    <span>Ưu đãi hạng {user.rank?.rankName}</span>
                    <span>-{formatVND(rankDiscount)}</span>
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-[#B4D58A]">
                    <span>Voucher ({appliedCoupon?.code})</span>
                    <span>-{formatVND(couponDiscount)}</span>
                  </div>
                )}
                {pointsDiscount > 0 && (
                  <div className="flex justify-between text-[#B4D58A]">
                    <span>Đổi {safePoints.toLocaleString('vi-VN')} điểm</span>
                    <span>-{formatVND(pointsDiscount)}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-white/15 flex items-center justify-between">
                <span className="font-bold">Thành tiền</span>
                <span className="text-2xl font-extrabold text-[#F3DA8A]">
                  {formatVND(finalTotal)}
                </span>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  disabled={submitting}
                  onClick={() => handleCheckout(false)}
                  className="w-full rounded-full bg-[#F2AFC0] text-[#231B2E] py-3 font-extrabold text-sm hover:bg-[#F3DA8A] transition"
                >
                  {submitting
                    ? 'Đang xử lý...'
                    : loaiDonHang === 'Giao hàng' && activeTable === 0
                      ? 'Đặt giao hàng (COD / QR)'
                      : 'Xác nhận & In Bill'}
                </button>

                {(loaiDonHang !== 'Giao hàng' || activeTable > 0) && (
                  <button
                    disabled={submitting}
                    onClick={() => handleCheckout(true)}
                    className="w-full rounded-full border border-white/30 text-white py-2.5 text-xs font-bold hover:bg-white/10 transition"
                  >
                    Thanh toán ngay &amp; Hoàn tất đơn
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
