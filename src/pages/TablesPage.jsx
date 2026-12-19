import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Utensils,
  Plus,
  Minus,
  Trash2,
  ArrowRightLeft,
  CheckCircle2,
  Sparkles,
  Receipt,
  X,
} from 'lucide-react';
import { apiRequest, formatVND } from '../services/api';
import { socket } from '../services/socket';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function TablesPage() {
  const { selectTable } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tables, setTables] = useState([]);
  const [newTableName, setNewTableName] = useState('');
  const [loading, setLoading] = useState(true);

  const [detailData, setDetailData] = useState(null);
  const [targetTableId, setTargetTableId] = useState('');

  const loadTables = () => {
    apiRequest('/tables')
      .then(setTables)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTables();
    socket.on('table:updated', loadTables);
    return () => socket.off('table:updated', loadTables);
  }, []);

  const handleCreateTable = async (e) => {
    e.preventDefault();
    if (!newTableName.trim()) return;
    try {
      const res = await apiRequest('/tables', {
        method: 'POST',
        body: { tenBan: newTableName.trim() },
      });
      showToast(res.message, 'success');
      setNewTableName('');
      loadTables();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTable = async (id) => {
    if (!window.confirm('Xác nhận xóa bàn này?')) return;
    try {
      const res = await apiRequest(`/tables/${id}`, { method: 'DELETE' });
      showToast(res.message, 'success');
      loadTables();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openOrderDetail = async (maBan) => {
    try {
      const data = await apiRequest(`/tables/${maBan}/order`);
      setDetailData(data);
      setTargetTableId('');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderForTable = (maBan) => {
    selectTable(maBan);
    navigate(`/menu?maBan=${maBan}`);
  };

  const handleAdjustBillItem = async (maChiTiet, adjustment) => {
    if (!detailData?.ban) return;
    try {
      await apiRequest(`/orders/cart/item/${maChiTiet}`, {
        method: 'PATCH',
        body: { adjustment },
      });
      const refreshed = await apiRequest(`/tables/${detailData.ban.maBan}/order`);
      loadTables();
      if (!refreshed.order || refreshed.order.items.length === 0) {
        setDetailData(null);
      } else {
        setDetailData(refreshed);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePayTable = async (maBan) => {
    try {
      const res = await apiRequest(`/tables/${maBan}/pay`, { method: 'POST' });
      showToast(res.message, 'success');
      setDetailData(null);
      loadTables();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCleanTable = async (maBan) => {
    try {
      const res = await apiRequest(`/tables/${maBan}/clean`, { method: 'POST' });
      showToast(res.message, 'success');
      loadTables();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSwitchTable = async () => {
    if (!detailData?.ban || !targetTableId) return;
    try {
      const res = await apiRequest('/tables/switch', {
        method: 'POST',
        body: {
          maBanHienTai: detailData.ban.maBan,
          maBanMoi: Number(targetTableId),
        },
      });
      showToast(res.message, 'success');
      setDetailData(null);
      loadTables();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const statusMeta = (st) => {
    if (st === '1')
      return {
        label: 'Có khách',
        badge: 'bg-[#F2AFC0] text-[#231B2E]',
        card: 'border-[#F2AFC0] bg-[#FDF0F4]',
      };
    if (st === '2')
      return {
        label: 'Đang dọn',
        badge: 'bg-[#F3DA8A] text-[#231B2E]',
        card: 'border-[#F3DA8A] bg-[#FEF9E7]',
      };
    return {
      label: 'Bàn trống',
      badge: 'bg-[#B4D58A] text-[#231B2E]',
      card: 'border-[#ECE4F6] bg-white',
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
            <Utensils className="w-7 h-7 text-amber-600" /> Sơ đồ bàn POS
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Quản lý trạng thái bàn realtime, gọi món tại bàn, chuyển bàn và thanh toán nhanh.
          </p>
        </div>

        <form onSubmit={handleCreateTable} className="flex gap-2">
          <input
            type="text"
            value={newTableName}
            onChange={(e) => setNewTableName(e.target.value)}
            placeholder="Tên bàn mới (vd: Bàn 11)..."
            className="aura-input py-2 w-52"
          />
          <button type="submit" className="aura-btn-primary py-2 px-4 shrink-0">
            <Plus className="w-4 h-4" /> Thêm bàn
          </button>
        </form>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs font-bold">
        <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800">
          ● Trống ({tables.filter((t) => t.trangThai === '0').length})
        </span>
        <span className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-900">
          ● Có khách ({tables.filter((t) => t.trangThai === '1').length})
        </span>
        <span className="px-3 py-1.5 rounded-full bg-blue-100 text-blue-800">
          ● Đang dọn ({tables.filter((t) => t.trangThai === '2').length})
        </span>
      </div>

      {loading ? (
        <div className="aura-card p-10 text-center text-stone-500">Đang tải sơ đồ bàn...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {tables.map((t) => {
            const meta = statusMeta(t.trangThai);
            return (
              <div
                key={t.maBan}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-4 shadow-sm transition ${meta.card}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-lg text-espresso-900">{t.tenBan}</h3>
                    <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${meta.badge}`}>
                      {meta.label}
                    </span>
                  </div>
                  {t.trangThai !== '1' && (
                    <button
                      onClick={() => handleDeleteTable(t.maBan)}
                      className="text-stone-400 hover:text-red-600 p-1"
                      title="Xóa bàn"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {t.activeOrder ? (
                  <div className="text-xs bg-white/80 rounded-xl p-2.5 border border-amber-200">
                    <div className="text-stone-500">
                      Bill #{t.activeOrder.maHoaDon} • {t.activeOrder.soMon} món
                    </div>
                    <div className="font-extrabold text-amber-700 text-sm mt-0.5">
                      {formatVND(t.activeOrder.tongTamTinh)}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-stone-400 italic py-2">Sẵn sàng phục vụ</div>
                )}

                <div className="space-y-2">
                  {t.trangThai === '2' ? (
                    <button
                      onClick={() => handleCleanTable(t.maBan)}
                      className="w-full py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Đã dọn xong
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => handleOrderForTable(t.maBan)}
                        className="w-full py-2 rounded-xl bg-espresso-900 text-white text-xs font-bold hover:bg-amber-600 transition"
                      >
                        + Gọi món
                      </button>
                      {t.trangThai === '1' && (
                        <button
                          onClick={() => openOrderDetail(t.maBan)}
                          className="w-full py-2 rounded-xl bg-[#C2B0DC] text-[#231B2E] text-xs font-bold hover:bg-[#F2AFC0] flex items-center justify-center gap-1 transition"
                        >
                          <Receipt className="w-3.5 h-3.5" /> Xem Bill / Chuyển bàn
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table Bill & Switch Table Modal */}
      {detailData && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-xl font-extrabold text-espresso-900">
                  {detailData.ban.tenBan}
                  {detailData.order && ` — Bill #${detailData.order.maHoaDon}`}
                </h2>
              </div>
              <button
                onClick={() => setDetailData(null)}
                className="p-1.5 rounded-full hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailData.order?.items?.length > 0 ? (
              <>
                <div className="space-y-2.5">
                  {detailData.order.items.map((item) => (
                    <div
                      key={item.maChiTiet}
                      className="flex items-center justify-between gap-2 text-sm border-b border-stone-100 pb-2.5"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-espresso-900">
                          {item.tenMon} ({item.size})
                        </div>
                        <div className="text-xs text-stone-500">{item.ghiChu}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleAdjustBillItem(item.maChiTiet, -1)}
                          className="w-7 h-7 rounded-full border border-[#E4D8F2] flex items-center justify-center hover:bg-[#F5F0FA]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-bold text-xs">{item.soLuong}</span>
                        <button
                          onClick={() => handleAdjustBillItem(item.maChiTiet, 1)}
                          className="w-7 h-7 rounded-full border border-[#E4D8F2] flex items-center justify-center hover:bg-[#F5F0FA]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="font-bold text-[#8E6BBF] w-20 text-right">
                        {formatVND(item.donGia * item.soLuong)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-latte-50 rounded-2xl p-4 flex justify-between items-center font-bold">
                  <span>Tạm tính (+10% VAT khi thanh toán)</span>
                  <span className="text-lg text-amber-700">
                    {formatVND(
                      detailData.order.items.reduce((s, i) => s + i.donGia * i.soLuong, 0) * 1.1
                    )}
                  </span>
                </div>

                {/* Switch table */}
                {detailData.emptyTables?.length > 0 && (
                  <div className="flex gap-2 items-center pt-1">
                    <select
                      value={targetTableId}
                      onChange={(e) => setTargetTableId(e.target.value)}
                      className="aura-input py-2 text-xs flex-1"
                    >
                      <option value="">-- Chọn bàn trống để chuyển --</option>
                      {detailData.emptyTables.map((eb) => (
                        <option key={eb.maBan} value={eb.maBan}>
                          {eb.tenBan}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleSwitchTable}
                      disabled={!targetTableId}
                      className="px-4 py-2 rounded-xl border border-espresso-900 text-xs font-bold flex items-center gap-1 hover:bg-espresso-900 hover:text-white disabled:opacity-40"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" /> Chuyển bàn
                    </button>
                  </div>
                )}

                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={() => handleOrderForTable(detailData.ban.maBan)}
                    className="flex-1 aura-btn-primary py-2.5 text-xs"
                  >
                    Gọi thêm món
                  </button>
                  <button
                    onClick={() => handlePayTable(detailData.ban.maBan)}
                    className="flex-1 aura-btn-amber py-2.5 text-xs font-bold"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Thanh toán &amp; Trừ kho
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-stone-500 text-center py-6">Bàn hiện chưa có món nào.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

