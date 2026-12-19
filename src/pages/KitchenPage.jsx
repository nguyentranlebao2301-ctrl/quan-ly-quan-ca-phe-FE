import { useEffect, useState } from 'react';
import { Flame, CheckCircle2, Play, RefreshCw, Clock } from 'lucide-react';
import { apiRequest } from '../services/api';
import { socket } from '../services/socket';
import { useToast } from '../context/ToastContext';

export default function KitchenPage() {
  const { showToast } = useToast();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadQueue = () => {
    apiRequest('/kitchen')
      .then(setQueue)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQueue();
    socket.on('order:new', loadQueue);
    socket.on('kitchen:updated', loadQueue);
    return () => {
      socket.off('order:new', loadQueue);
      socket.off('kitchen:updated', loadQueue);
    };
  }, []);

  const handleAccept = async (maChiTiet) => {
    try {
      const res = await apiRequest(`/kitchen/${maChiTiet}/accept`, { method: 'POST' });
      showToast(res.message, 'info');
      loadQueue();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleComplete = async (maChiTiet) => {
    try {
      const res = await apiRequest(`/kitchen/${maChiTiet}/complete`, { method: 'POST' });
      showToast(res.message, 'success');
      loadQueue();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const waitingItems = queue.filter((q) => q.trangThaiMon === 0);
  const makingItems = queue.filter((q) => q.trangThaiMon === 1);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
            <Flame className="w-7 h-7 text-amber-600" /> Màn hình Bếp / Pha chế Realtime
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Đơn mới tự động xuất hiện ngay lập tức qua Socket.IO.
          </p>
        </div>
        <button onClick={loadQueue} className="aura-btn-primary text-xs py-2 px-4">
          <RefreshCw className="w-4 h-4" /> Làm mới
        </button>
      </div>

      {loading ? (
        <div className="aura-card p-10 text-center text-stone-500">Đang kết nối hàng chờ bếp...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Column 1: Chờ tiếp nhận */}
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#F3DA8A]/50 border border-[#F3DA8A] rounded-2xl px-4 py-3">
              <h2 className="font-extrabold text-[#231B2E]">🕒 Chờ tiếp nhận</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#231B2E] text-white text-xs font-bold">
                {waitingItems.length}
              </span>
            </div>

            {waitingItems.length === 0 ? (
              <div className="aura-card p-10 text-center text-stone-400 text-sm">
                Không có món chờ mới.
              </div>
            ) : (
              waitingItems.map((item) => (
                <div
                  key={item.maChiTiet}
                  className="aura-card p-4 border-l-4 border-l-amber-500 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-espresso-900 text-amber-400 text-xs font-bold">
                        {item.tenBan}
                      </span>
                      <span className="text-xs text-stone-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Đơn #{item.maHoaDon}
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-espresso-900">
                      {item.soLuong}x {item.tenMon}
                    </h3>
                    <p className="text-xs text-stone-600">{item.ghiChu}</p>
                  </div>

                  <button
                    onClick={() => handleAccept(item.maChiTiet)}
                    className="aura-btn-amber px-4 py-2.5 shrink-0 text-xs font-bold"
                  >
                    <Play className="w-4 h-4" /> Tiếp nhận
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Column 2: Đang pha chế */}
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#C2B0DC]/45 border border-[#C2B0DC] rounded-2xl px-4 py-3">
              <h2 className="font-extrabold text-[#231B2E]">🥤 Đang pha chế</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#231B2E] text-white text-xs font-bold">
                {makingItems.length}
              </span>
            </div>

            {makingItems.length === 0 ? (
              <div className="aura-card p-10 text-center text-stone-400 text-sm">
                Chưa có món nào đang pha.
              </div>
            ) : (
              makingItems.map((item) => (
                <div
                  key={item.maChiTiet}
                  className="aura-card p-4 border-l-4 border-l-blue-500 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-bold">
                        {item.tenBan}
                      </span>
                      <span className="text-xs text-stone-400">Đơn #{item.maHoaDon}</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-espresso-900">
                      {item.soLuong}x {item.tenMon}
                    </h3>
                    <p className="text-xs text-stone-600">{item.ghiChu}</p>
                  </div>

                  <button
                    onClick={() => handleComplete(item.maChiTiet)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-4 py-2.5 text-xs font-bold hover:bg-emerald-700 shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Hoàn thành
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

