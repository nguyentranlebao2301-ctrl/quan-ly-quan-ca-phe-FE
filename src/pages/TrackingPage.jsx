import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Truck, CheckCircle2, Clock, Radio } from 'lucide-react';
import { apiRequest, formatVND } from '../services/api';
import { socket } from '../services/socket';
import LiveMap from '../components/LiveMap';

const STEPS = ['Mới đặt', 'Đang giao', 'Hoàn thành'];

export default function TrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shipperPos, setShipperPos] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    apiRequest(`/gps/tracking/${id || 'latest'}`)
      .then((data) => {
        setOrder(data);
        socket.emit('join_order', String(data.maHoaDon));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const onLocation = (payload) => {
      if (order && String(payload.orderId) === String(order.maHoaDon)) {
        setShipperPos(payload);
      }
    };
    const onStatus = (payload) => {
      if (order && Number(payload.maHoaDon) === Number(order.maHoaDon)) {
        setOrder((prev) =>
          prev ? { ...prev, trangThaiDonHang: payload.trangThaiDonHang || prev.trangThaiDonHang } : prev
        );
      }
    };

    socket.on('gps:location', onLocation);
    socket.on('order:status', onStatus);
    return () => {
      socket.off('gps:location', onLocation);
      socket.off('order:status', onStatus);
    };
  }, [order]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-stone-500">
        Đang tải dữ liệu định vị đơn hàng...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="aura-card p-8 text-center space-y-4">
          <MapPin className="w-10 h-10 text-amber-500 mx-auto" />
          <h2 className="text-lg font-bold text-espresso-900">
            {error || 'Chưa có đơn giao hàng nào'}
          </h2>
          <Link to="/menu" className="aura-btn-primary">
            Đặt giao hàng ngay
          </Link>
        </div>
      </div>
    );
  }

  const currentStepIdx = Math.max(0, STEPS.indexOf(order.trangThaiDonHang));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2">
            <Truck className="w-7 h-7 text-amber-600" /> Theo dõi đơn hàng #{order.maHoaDon}
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            Địa chỉ nhận: <strong>{order.diaChiGiaoHang}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <Radio className="w-4 h-4 animate-pulse" />
          {shipperPos ? 'Đang nhận tín hiệu GPS trực tiếp' : 'Đang chờ Shipper bật phát GPS'}
        </div>
      </div>

      {/* Stepper */}
      <div className="aura-card p-5">
        <div className="grid grid-cols-3 gap-4">
          {STEPS.map((label, idx) => {
            const done = idx <= currentStepIdx && order.trangThaiDonHang !== 'Đã hủy';
            return (
              <div key={label} className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                    done ? 'bg-amber-500 text-espresso-950' : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  {done ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                </div>
                <div>
                  <div className={`text-sm font-bold ${done ? 'text-espresso-900' : 'text-stone-400'}`}>
                    {label}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {idx === 0 ? 'Quán tiếp nhận' : idx === 1 ? 'Shipper đang tới' : 'Đã giao thành công'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LiveMap
            markers={
              shipperPos
                ? [
                    {
                      orderId: order.maHoaDon,
                      lat: shipperPos.lat,
                      lng: shipperPos.lng,
                      popup: `<b>Shipper đơn #${order.maHoaDon}</b><br/>Cập nhật: ${new Date(
                        shipperPos.updatedAt
                      ).toLocaleTimeString('vi-VN')}`,
                    },
                  ]
                : []
            }
          />
        </div>

        <div className="aura-card p-5 space-y-4 h-fit">
          <h3 className="font-bold text-espresso-900">Chi tiết đơn #{order.maHoaDon}</h3>
          <div className="text-xs text-stone-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {new Date(order.ngayTao).toLocaleString('vi-VN')}
          </div>
          <div className="space-y-2 border-y border-stone-100 py-3 text-sm">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span>
                  {item.soLuong}x {item.tenMon} ({item.size})
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center font-bold">
            <span>Tổng cộng</span>
            <span className="text-xl text-amber-700">{formatVND(order.tongTien)}</span>
          </div>
          {shipperPos && (
            <div className="text-xs bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-950">
              🛵 Tọa độ hiện tại: {shipperPos.lat.toFixed(5)}, {shipperPos.lng.toFixed(5)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

