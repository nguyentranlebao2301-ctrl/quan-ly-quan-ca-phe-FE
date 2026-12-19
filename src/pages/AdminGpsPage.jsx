import { useEffect, useState } from 'react';
import { MapPin, Radio } from 'lucide-react';
import { socket } from '../services/socket';
import LiveMap from '../components/LiveMap';

export default function AdminGpsPage() {
  const [shippers, setShippers] = useState({});

  useEffect(() => {
    socket.emit('join_admin');

    const onLocation = (payload) => {
      setShippers((prev) => ({ ...prev, [payload.orderId]: payload }));
    };
    const onStopped = ({ orderId }) => {
      setShippers((prev) => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
    };

    socket.on('gps:location', onLocation);
    socket.on('gps:stopped', onStopped);

    return () => {
      socket.off('gps:location', onLocation);
      socket.off('gps:stopped', onStopped);
    };
  }, []);

  const activeList = Object.values(shippers);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
            <MapPin className="w-7 h-7 text-amber-600" /> Trung tâm Giám sát GPS Shipper
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Theo dõi đồng thời toàn bộ shipper đang giao hàng theo thời gian thực.
          </p>
        </div>
        <div className="px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <Radio className="w-4 h-4 animate-pulse" />
          Đang hoạt động: {activeList.length} shipper
        </div>
      </div>

      <LiveMap
        height="520px"
        markers={activeList.map((s) => ({
          orderId: s.orderId,
          lat: s.lat,
          lng: s.lng,
          popup: `<b>${s.shipperName}</b><br/>Đơn #${s.orderId}<br/>${new Date(
            s.updatedAt
          ).toLocaleTimeString('vi-VN')}`,
        }))}
      />

      {activeList.length === 0 && (
        <div className="aura-card p-5 text-sm text-stone-500 text-center">
          Chưa có shipper nào đang phát GPS. Bạn có thể mở tab <strong>/shipper</strong> để bật chế
          độ mô phỏng di chuyển và xem bản đồ cập nhật tức thì!
        </div>
      )}
    </div>
  );
}

