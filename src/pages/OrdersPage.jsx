import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ReceiptText, MapPin, Clock, CheckCircle2, QrCode, XCircle, X } from 'lucide-react';
import { apiRequest, formatVND } from '../services/api';
import { socket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STATUS_COLORS = {
  'Mới đặt': 'bg-blue-100 text-blue-800',
  'Đang giao': 'bg-[#F3DA8A]/60 text-[#231B2E]',
  'Hoàn thành': 'bg-[#B4D58A]/50 text-[#231B2E]',
  'Đã hủy': 'bg-rose-100 text-rose-700',
  'Tại quán': 'bg-[#C2B0DC]/50 text-[#231B2E]',
  'Mang đi': 'bg-stone-100 text-stone-800',
};

export default function OrdersPage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrOrder, setQrOrder] = useState(null);

  const loadOrders = () => {
    setLoading(true);
    apiRequest('/orders/my')
      .then(setOrders)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
    socket.on('order:status', loadOrders);
    return () => socket.off('order:status', loadOrders);
  }, []);

  const handleCancelOrder = async (maHoaDon) => {
    if (!window.confirm(`Xác nhận hủy đơn hàng #${maHoaDon}?`)) return;
    try {
      const res = await apiRequest(`/orders/${maHoaDon}/cancel`, { method: 'POST' });
      showToast(res.message, 'info');
      loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmQrPayment = async (maHoaDon) => {
    try {
      const res = await apiRequest(`/orders/${maHoaDon}/confirm-payment`, { method: 'POST' });
      showToast(res.message, 'success');
      setQrOrder(null);
      loadOrders();
      refreshUser();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#231B2E] flex items-center gap-2.5">
          <ReceiptText className="w-7 h-7 text-[#8E6BBF]" /> Lịch sử đơn hàng của bạn
        </h1>
        <p className="text-sm text-[#7D6B94] mt-1">
          Theo dõi toàn bộ đơn tại quán, mang đi và đơn giao hàng theo thời gian thực.
        </p>
      </div>

      {loading ? (
        <div className="aura-card p-10 text-center text-[#7D6B94]">Đang tải đơn hàng...</div>
      ) : orders.length === 0 ? (
        <div className="aura-card p-12 text-center space-y-3">
          <p className="text-[#4B3D60]">Bạn chưa có đơn hàng nào.</p>
          <Link to="/menu" className="aura-btn-primary">
            Đặt món đầu tiên ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const canPay =
              order.trangThai !== 'Đã thanh toán' && order.trangThaiDonHang !== 'Đã hủy';
            const canCancel =
              order.trangThai !== 'Đã thanh toán' && order.trangThaiDonHang === 'Mới đặt';

            return (
              <div key={order.maHoaDon} className="aura-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1EAF8] pb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-[#231B2E] text-base">
                        Đơn #{order.maHoaDon}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          STATUS_COLORS[order.trangThaiDonHang] || 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {order.trangThaiDonHang || order.loaiDonHang}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          order.trangThai === 'Đã thanh toán'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-[#FEF9E7] text-[#7A5E14] border border-[#F3DA8A]'
                        }`}
                      >
                        {order.trangThai}
                      </span>
                    </div>
                    <div className="text-xs text-[#9A8EAD] flex items-center gap-1 mt-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(order.ngayTao).toLocaleString('vi-VN')}
                      {order.tenBan && ` • ${order.tenBan}`}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-extrabold text-[#8E6BBF]">
                      {formatVND(order.tongTien)}
                    </div>
                    {order.loaiDonHang === 'Giao hàng' && order.trangThaiDonHang !== 'Đã hủy' && (
                      <Link
                        to={`/tracking/${order.maHoaDon}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#231B2E] hover:text-[#8E6BBF] mt-1"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#8E6BBF]" /> Xem GPS giao hàng →
                      </Link>
                    )}
                  </div>
                </div>

                {order.diaChiGiaoHang && (
                  <p className="text-xs text-[#4B3D60]">
                    📍 Giao tới: <strong>{order.diaChiGiaoHang}</strong>
                  </p>
                )}

                <div className="space-y-1.5">
                  {order.items?.map((ct) => (
                    <div key={ct.maChiTiet} className="flex justify-between text-sm">
                      <div>
                        <span className="font-semibold text-[#231B2E]">
                          {ct.soLuong}x {ct.tenMon}
                        </span>
                        <span className="text-xs text-[#7D6B94] ml-2">({ct.size})</span>
                        {ct.trangThaiMon === 2 && (
                          <CheckCircle2 className="w-3.5 h-3.5 inline ml-1.5 text-emerald-600" />
                        )}
                      </div>
                      <span className="font-semibold text-[#4B3D60]">
                        {formatVND(ct.donGia * ct.soLuong)}
                      </span>
                    </div>
                  ))}
                </div>

                {(canPay || canCancel) && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F1EAF8]">
                    {canPay && (
                      <button
                        onClick={() => setQrOrder(order)}
                        className="aura-btn-amber py-2 px-4 text-xs"
                      >
                        <QrCode className="w-4 h-4" /> Thanh toán QR
                      </button>
                    )}
                    {canCancel && (
                      <button
                        onClick={() => handleCancelOrder(order.maHoaDon)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                      >
                        <XCircle className="w-4 h-4" /> Hủy đơn
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* QR Payment Modal */}
      {qrOrder && (
        <div className="fixed inset-0 z-[100] bg-[#231B2E]/50 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-[#231B2E]">
                Thanh toán Đơn #{qrOrder.maHoaDon}
              </h3>
              <button onClick={() => setQrOrder(null)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-2xl font-extrabold text-[#8E6BBF]">{formatVND(qrOrder.tongTien)}</p>
            <img
              src="/images/qr-thanh-toan.jpg"
              alt="QR Thanh toán"
              className="w-52 mx-auto rounded-2xl border border-[#ECE4F6]"
            />
            <button
              onClick={() => handleConfirmQrPayment(qrOrder.maHoaDon)}
              className="aura-btn-primary w-full py-3"
            >
              Xác nhận đã chuyển khoản
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
