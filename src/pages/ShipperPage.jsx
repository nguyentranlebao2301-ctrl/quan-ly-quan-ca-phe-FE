import { useEffect, useRef, useState } from 'react';
import { Navigation, Radio, Square, Truck, Play, CheckCircle2 } from 'lucide-react';
import { apiRequest, formatVND } from '../services/api';
import { socket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LiveMap from '../components/LiveMap';

// Demo route around District 1, Ho Chi Minh City (from Aura Cafe to Bitexco)
const DEMO_ROUTE = [
  [10.7769, 106.7009],
  [10.7756, 106.7021],
  [10.7742, 106.7031],
  [10.7731, 106.7039],
  [10.7718, 106.7044],
  [10.7716, 106.7032],
  [10.7729, 106.7019],
  [10.7748, 106.7012],
];

export default function ShipperPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [broadcasting, setBroadcasting] = useState(false);
  const [currentCoords, setCurrentCoords] = useState(null);

  const watchIdRef = useRef(null);
  const simTimerRef = useRef(null);

  const loadShipperOrders = () => {
    apiRequest('/gps/shipper-orders')
      .then((data) => {
        setOrders(data);
        if (data.length > 0 && !data.some((x) => x.maHoaDon === selectedOrderId)) {
          setSelectedOrderId(data[0].maHoaDon);
        } else if (data.length === 0) {
          setSelectedOrderId(null);
        }
      })
      .catch((err) => showToast(err.message, 'error'));
  };

  useEffect(() => {
    loadShipperOrders();
    return () => stopTracking();
  }, []);

  const handleShipperStatus = async (maHoaDon, trangThaiMoi) => {
    try {
      const res = await apiRequest(`/orders/${maHoaDon}/status`, {
        method: 'PATCH',
        body: { trangThaiMoi },
      });
      showToast(res.message, 'success');
      if (trangThaiMoi === 'Hoàn thành') stopTracking();
      loadShipperOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    if (selectedOrderId) {
      socket.emit('stop_shipper_location', { orderId: String(selectedOrderId) });
    }
    setBroadcasting(false);
  };

  const emitLocation = (orderId, lat, lng) => {
    setCurrentCoords({ lat, lng });
    socket.emit('update_shipper_location', {
      orderId: String(orderId),
      lat,
      lng,
      shipperName: user?.tenDangNhap || 'Shipper Aura',
    });
  };

  const startRealGps = () => {
    if (!selectedOrderId) return showToast('Vui lòng chọn đơn hàng!', 'error');
    if (!navigator.geolocation) {
      return showToast('Trình duyệt không hỗ trợ GPS, hãy dùng chế độ mô phỏng!', 'error');
    }
    stopTracking();
    setBroadcasting(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => emitLocation(selectedOrderId, pos.coords.latitude, pos.coords.longitude),
      () => {
        showToast('Không lấy được quyền GPS, chuyển sang chạy mô phỏng...', 'info');
        startSimulatedGps();
      },
      { enableHighAccuracy: true }
    );
    showToast(`Đang phát GPS thực tế cho đơn #${selectedOrderId}!`, 'success');
  };

  const startSimulatedGps = () => {
    if (!selectedOrderId) return showToast('Vui lòng chọn đơn hàng!', 'error');
    stopTracking();
    setBroadcasting(true);
    let idx = 0;
    emitLocation(selectedOrderId, DEMO_ROUTE[0][0], DEMO_ROUTE[0][1]);
    simTimerRef.current = setInterval(() => {
      idx = (idx + 1) % DEMO_ROUTE.length;
      emitLocation(selectedOrderId, DEMO_ROUTE[idx][0], DEMO_ROUTE[idx][1]);
    }, 1800);
    showToast(`Đang mô phỏng di chuyển GPS cho đơn #${selectedOrderId}!`, 'info');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
            <Truck className="w-7 h-7 text-amber-600" /> Bảng điều khiển Shipper GPS
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Chọn đơn hàng đang giao và bật phát tọa độ realtime cho Khách hàng &amp; Admin theo dõi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!broadcasting ? (
            <>
              <button onClick={startRealGps} className="aura-btn-primary text-xs py-2.5">
                <Navigation className="w-4 h-4" /> Phát GPS thiết bị
              </button>
              <button onClick={startSimulatedGps} className="aura-btn-amber text-xs py-2.5 font-bold">
                <Play className="w-4 h-4" /> Mô phỏng di chuyển (Demo)
              </button>
            </>
          ) : (
            <button
              onClick={stopTracking}
              className="inline-flex items-center gap-2 rounded-full bg-red-600 text-white px-5 py-2.5 text-xs font-bold hover:bg-red-700"
            >
              <Square className="w-4 h-4" /> Dừng phát GPS
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <h3 className="font-bold text-sm text-stone-600 uppercase tracking-wider">
            Đơn giao hàng ({orders.length})
          </h3>
          {orders.length === 0 ? (
            <div className="aura-card p-6 text-sm text-stone-500 text-center">
              Hiện chưa có đơn giao hàng nào.
            </div>
          ) : (
            orders.map((o) => {
              const active = selectedOrderId === o.maHoaDon;
              return (
                <button
                  key={o.maHoaDon}
                  onClick={() => {
                    if (broadcasting) stopTracking();
                    setSelectedOrderId(o.maHoaDon);
                  }}
                  className={`w-full text-left aura-card p-4 space-y-1.5 border-2 transition ${
                    active ? 'border-amber-500 bg-amber-50/40' : 'border-stone-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-espresso-900">Đơn #{o.maHoaDon}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                      {o.trangThaiDonHang}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">📍 {o.diaChiGiaoHang}</p>
                  <div className="flex justify-between text-xs pt-1">
                    <span className="text-stone-500">👤 {o.tenKhach}</span>
                    <span className="font-bold text-[#8E6BBF]">{formatVND(o.tongTien)}</span>
                  </div>
                  <div className="flex gap-2 pt-2">
                    {o.trangThaiDonHang === 'Mới đặt' && (
                      <span
                        role="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShipperStatus(o.maHoaDon, 'Đang giao');
                        }}
                        className="px-3 py-1 rounded-full bg-[#231B2E] text-white text-[11px] font-bold hover:bg-[#8E6BBF]"
                      >
                        Nhận giao đơn
                      </span>
                    )}
                    {o.trangThaiDonHang === 'Đang giao' && (
                      <span
                        role="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShipperStatus(o.maHoaDon, 'Hoàn thành');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Đã giao xong
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-2 space-y-3">
          {broadcasting && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <Radio className="w-4 h-4 animate-pulse" />
              Đang phát vị trí đơn #{selectedOrderId}
              {currentCoords &&
                ` (${currentCoords.lat.toFixed(5)}, ${currentCoords.lng.toFixed(5)})`}
            </div>
          )}
          <LiveMap
            height="460px"
            markers={
              currentCoords
                ? [
                    {
                      orderId: selectedOrderId,
                      lat: currentCoords.lat,
                      lng: currentCoords.lng,
                      popup: `<b>Shipper đơn #${selectedOrderId}</b>`,
                    },
                  ]
                : []
            }
          />
        </div>
      </div>
    </div>
  );
}

