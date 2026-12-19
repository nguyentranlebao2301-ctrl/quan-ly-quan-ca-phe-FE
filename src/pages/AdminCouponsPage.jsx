import { useEffect, useState } from 'react';
import { Ticket, Plus, Trash2, Pencil, X } from 'lucide-react';
import { apiRequest, formatVND } from '../services/api';
import { useToast } from '../context/ToastContext';

const EMPTY_FORM = {
  code: '',
  moTa: '',
  loaiGiamGia: 'PhanTram',
  giaTri: 10,
  giaTriDonHangToiThieu: 0,
  ngayBatDau: '',
  ngayKetThuc: '',
  soLuong: 100,
  isActive: true,
};

export default function AdminCouponsPage() {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadCoupons = () => {
    apiRequest('/coupons')
      .then(setCoupons)
      .catch((err) => showToast(err.message, 'error'));
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code,
      moTa: c.moTa,
      loaiGiamGia: c.loaiGiamGia,
      giaTri: c.giaTri,
      giaTriDonHangToiThieu: c.giaTriDonHangToiThieu,
      ngayBatDau: c.ngayBatDau ? new Date(c.ngayBatDau).toISOString().slice(0, 10) : '',
      ngayKetThuc: c.ngayKetThuc ? new Date(c.ngayKetThuc).toISOString().slice(0, 10) : '',
      soLuong: c.soLuong,
      isActive: c.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const res = await apiRequest(`/coupons/${editing.maKM}`, { method: 'PUT', body: form });
        showToast(res.message, 'success');
      } else {
        const res = await apiRequest('/coupons', { method: 'POST', body: form });
        showToast(res.message, 'success');
      }
      setModalOpen(false);
      loadCoupons();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa mã khuyến mãi này?')) return;
    try {
      const res = await apiRequest(`/coupons/${id}`, { method: 'DELETE' });
      showToast(res.message, 'info');
      loadCoupons();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
            <Ticket className="w-7 h-7 text-amber-600" /> Quản lý Mã khuyến mãi
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Tạo voucher giảm theo phần trăm (%) hoặc tiền mặt (VNĐ).
          </p>
        </div>
        <button onClick={openCreate} className="aura-btn-amber py-2.5 px-5 text-xs font-bold">
          <Plus className="w-4 h-4" /> Tạo mã mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.maKM} className="aura-card p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-lg font-extrabold text-espresso-900 bg-amber-100 px-3 py-1 rounded-lg">
                  {c.code}
                </span>
                <span
                  className={`ml-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {c.isActive ? 'Đang bật' : 'Đã tắt'}
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => openEdit(c)}
                  className="p-1.5 text-amber-700 hover:bg-amber-50 rounded-lg"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(c.maKM)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-xs text-stone-600">{c.moTa || 'Không có mô tả'}</p>

            <div className="text-xs space-y-1 pt-2 border-t border-stone-100">
              <div>
                Giảm:{' '}
                <strong className="text-amber-700">
                  {c.loaiGiamGia === 'PhanTram' ? `${c.giaTri}%` : formatVND(c.giaTri)}
                </strong>
              </div>
              <div>Đơn tối thiểu: {formatVND(c.giaTriDonHangToiThieu)}</div>
              <div>Số lượt còn lại: {c.soLuong}</div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="font-extrabold text-lg text-espresso-900">
                {editing ? `Sửa mã ${editing.code}` : 'Tạo mã khuyến mãi mới'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">Mã Code *</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className="aura-input uppercase font-mono"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">Mô tả</label>
              <input
                type="text"
                value={form.moTa}
                onChange={(e) => setForm({ ...form, moTa: e.target.value })}
                className="aura-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">Loại giảm</label>
                <select
                  value={form.loaiGiamGia}
                  onChange={(e) => setForm({ ...form, loaiGiamGia: e.target.value })}
                  className="aura-input"
                >
                  <option value="PhanTram">Phần trăm (%)</option>
                  <option value="TienMat">Tiền mặt (VNĐ)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">Giá trị</label>
                <input
                  type="number"
                  min={1}
                  value={form.giaTri}
                  onChange={(e) => setForm({ ...form, giaTri: Number(e.target.value) })}
                  className="aura-input"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">Đơn tối thiểu</label>
                <input
                  type="number"
                  min={0}
                  value={form.giaTriDonHangToiThieu}
                  onChange={(e) =>
                    setForm({ ...form, giaTriDonHangToiThieu: Number(e.target.value) })
                  }
                  className="aura-input"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">Số lượt</label>
                <input
                  type="number"
                  min={0}
                  value={form.soLuong}
                  onChange={(e) => setForm({ ...form, soLuong: Number(e.target.value) })}
                  className="aura-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">Ngày bắt đầu</label>
                <input
                  type="date"
                  value={form.ngayBatDau}
                  onChange={(e) => setForm({ ...form, ngayBatDau: e.target.value })}
                  className="aura-input"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">Ngày kết thúc</label>
                <input
                  type="date"
                  value={form.ngayKetThuc}
                  onChange={(e) => setForm({ ...form, ngayKetThuc: e.target.value })}
                  className="aura-input"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Kích hoạt mã ngay
            </label>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 rounded-full border border-stone-300 text-sm font-semibold"
              >
                Hủy
              </button>
              <button type="submit" className="flex-1 aura-btn-primary py-2.5">
                Lưu mã
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

