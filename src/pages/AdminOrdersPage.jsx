import { useEffect, useState } from 'react';
import { Truck, CheckCircle2, XCircle, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest, formatVND } from '../services/api';
import { socket } from '../services/socket';
import { useToast } from '../context/ToastContext';

const STATUS_TABS = ['', 'Mới đặt', 'Đang giao', 'Hoàn thành', 'Đã hủy'];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
    apiRequest(`/orders/manage${qs}`)
      .then(setOrders)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  useEffect(() => {
    socket.on('order:new', loadOrders);
    return () => socket.off('order:new', loadOrders);
  }, [statusFilter]);

  const updateStatus = async (maHoaDon, trangThaiMoi) => {
    try {
      const res = await apiRequest(`/orders/${maHoaDon}/status`, {
        method: 'PATCH',
        body: { trangThaiMoi },
      });
      showToast(res.message, 'success');
      loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
          <Truck className="w-7 h-7 text-amber-600" /> Quản lý Đơn giao hàng
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Duyệt đơn mới, điều phối shipper và hoàn thành đơn (tự động trừ kho &amp; cộng điểm).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((st) => (
          <button
            key={st || 'all'}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              statusFilter === st
                ? 'bg-espresso-900 text-amber-400'
                : 'bg-white border border-stone-200 text-stone-700 hover:border-amber-400'
            }`}
          >
            {st || 'Tất cả'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="aura-card p-10 text-center text-stone-500">Đang tải danh sách đơn...</div>
      ) : orders.length === 0 ? (
        <div className="aura-card p-10 text-center text-stone-400">Không có đơn giao hàng nào.</div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.maHoaDon} className="aura-card p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-lg text-espresso-900">
                      Đơn #{o.maHoaDon}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                      {o.trangThaiDonHang}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 text-stone-700">
                      {o.trangThai}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    👤 {o.tenKhach} • 📞 {o.soDienThoai || 'Không có SĐT'} • 🕒{' '}
                    {new Date(o.ngayTao).toLocaleString('vi-VN')}
                  </p>
                  <p className="text-xs text-espresso-900 font-semibold mt-0.5">
                    📍 {o.diaChiGiaoHang}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xl font-extrabold text-amber-700">{formatVND(o.tongTien)}</div>
                  <Link
                    to={`/tracking/${o.maHoaDon}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline mt-1"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Mở GPS
                  </Link>
                </div>
              </div>

              <div className="text-sm space-y-1">
                {o.items?.map((ct) => (
                  <div key={ct.maChiTiet} className="flex justify-between text-stone-700">
                    <span>
                      {ct.soLuong}x {ct.tenMon} ({ct.size})
                    </span>
                    <span>{formatVND(ct.donGia * ct.soLuong)}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {o.trangThaiDonHang === 'Mới đặt' && (
                  <button
                    onClick={() => updateStatus(o.maHoaDon, 'Đang giao')}
                    className="aura-btn-amber py-2 px-4 text-xs font-bold"
                  >
                    <Truck className="w-4 h-4" /> Xác nhận &amp; Bắt đầu giao
                  </button>
                )}
                {['Mới đặt', 'Đang giao'].includes(o.trangThaiDonHang) && (
                  <>
                    <button
                      onClick={() => updateStatus(o.maHoaDon, 'Hoàn thành')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-4 py-2 text-xs font-bold hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Hoàn thành đơn
                    </button>
                    <button
                      onClick={() => updateStatus(o.maHoaDon, 'Đã hủy')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-red-50 text-red-600 border border-red-200 px-4 py-2 text-xs font-bold hover:bg-red-100"
                    >
                      <XCircle className="w-4 h-4" /> Hủy đơn
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

