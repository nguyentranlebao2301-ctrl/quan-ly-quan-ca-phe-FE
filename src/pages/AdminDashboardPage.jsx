import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { LayoutDashboard, TrendingUp, DollarSign, ShoppingBag, Truck, Filter } from 'lucide-react';
import { apiRequest, formatVND } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminDashboardPage() {
  const { showToast } = useToast();

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loaiDonHang, setLoaiDonHang] = useState('');

  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (fromDate) qs.set('fromDate', fromDate);
      if (toDate) qs.set('toDate', toDate);
      if (loaiDonHang) qs.set('loaiDonHang', loaiDonHang);

      const [dash, txs] = await Promise.all([
        apiRequest(`/stats/dashboard?${qs.toString()}`),
        apiRequest(`/stats/transactions${loaiDonHang ? `?loaiDonHang=${encodeURIComponent(loaiDonHang)}` : ''}`),
      ]);
      setStats(dash);
      setTransactions(txs);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [fromDate, toDate, loaiDonHang]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
            <LayoutDashboard className="w-7 h-7 text-amber-600" /> Dashboard Thống kê
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Doanh thu thực thu, biểu đồ theo ngày, Top 5 món bán chạy và lịch sử giao dịch.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-2.5 rounded-2xl border border-stone-200 shadow-sm">
          <Filter className="w-4 h-4 text-stone-400 ml-1" />
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="aura-input py-1.5 text-xs w-auto"
          />
          <span className="text-stone-400 text-xs">→</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="aura-input py-1.5 text-xs w-auto"
          />
          <select
            value={loaiDonHang}
            onChange={(e) => setLoaiDonHang(e.target.value)}
            className="aura-input py-1.5 text-xs w-auto"
          >
            <option value="">Tất cả loại đơn</option>
            <option value="Tại quán">Tại quán</option>
            <option value="Mang đi">Mang đi</option>
            <option value="Giao hàng">Giao hàng</option>
          </select>
        </div>
      </div>

      {loading || !stats ? (
        <div className="aura-card p-12 text-center text-stone-500">Đang tổng hợp số liệu từ Neon...</div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="aura-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-stone-500">
                <span>DOANH THU HÔM NAY</span>
                <DollarSign className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-espresso-900">
                {formatVND(stats.revenueToday)}
              </div>
              <div
                className={`text-xs font-bold flex items-center gap-1 ${
                  stats.growth >= 0 ? 'text-emerald-600' : 'text-red-600'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                {stats.growth >= 0 ? `+${stats.growth}%` : `${stats.growth}%`} so với hôm qua
              </div>
            </div>

            <div className="aura-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-stone-500">
                <span>TỔNG THỰC THU (KỲ LỌC)</span>
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-emerald-700">
                {formatVND(stats.tongDoanhThu)}
              </div>
              <div className="text-xs text-stone-500">Đã thanh toán thành công</div>
            </div>

            <div className="aura-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-stone-500">
                <span>SỐ ĐƠN ĐÃ THANH TOÁN</span>
                <ShoppingBag className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-extrabold text-espresso-900">{stats.tongSoDon}</div>
              <div className="text-xs text-stone-500">Đơn hoàn tất trong kỳ</div>
            </div>

            <div className="aura-card p-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-stone-500">
                <span>ĐƠN GIAO HÀNG CHỜ XỬ LÝ</span>
                <Truck className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-amber-700">{stats.pendingOrderCount}</div>
              <div className="text-xs text-stone-500">
                Dự kiến thu: <strong>{formatVND(stats.projectedRevenue)}</strong>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="aura-card p-5 lg:col-span-2">
              <h3 className="font-bold text-espresso-900 mb-4">Biểu đồ Doanh thu theo ngày</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.chartData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9B7AC4" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#F2AFC0" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                    <Tooltip formatter={(value) => [formatVND(value), 'Doanh thu']} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="#8E6BBF"
                      strokeWidth={3}
                      fill="url(#revGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="aura-card p-5">
              <h3 className="font-bold text-espresso-900 mb-4">Top 5 Món bán chạy</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.topProducts} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="tenMon" type="category" width={110} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v} ly`, 'Số lượng bán']} />
                    <Bar dataKey="soLuong" fill="#231B2E" radius={[0, 10, 10, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div className="aura-card overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-bold text-espresso-900">Lịch sử giao dịch gần nhất</h3>
              <span className="text-xs text-stone-500">{transactions.length} hóa đơn</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                  <tr>
                    <th className="px-4 py-3">Mã HĐ</th>
                    <th className="px-4 py-3">Thời gian</th>
                    <th className="px-4 py-3">Khách / Bàn</th>
                    <th className="px-4 py-3">Loại đơn</th>
                    <th className="px-4 py-3">Thanh toán</th>
                    <th className="px-4 py-3 text-right">Tổng tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {transactions.map((tx) => (
                    <tr key={tx.maHoaDon} className="hover:bg-amber-50/30">
                      <td className="px-4 py-3 font-bold">#{tx.maHoaDon}</td>
                      <td className="px-4 py-3 text-xs text-stone-500">
                        {new Date(tx.ngayTao).toLocaleString('vi-VN')}
                      </td>
                      <td className="px-4 py-3">
                        {tx.tenBan ? `${tx.tenBan} • ` : ''}
                        {tx.tenKhach}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">{tx.loaiDonHang}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            tx.trangThai === 'Đã thanh toán'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {tx.trangThai}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-espresso-900">
                        {formatVND(tx.tongTien)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

