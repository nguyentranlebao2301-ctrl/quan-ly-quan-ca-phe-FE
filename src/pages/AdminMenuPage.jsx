import { useEffect, useState } from 'react';
import { UtensilsCrossed, Plus, Pencil, Trash2, RotateCcw, X } from 'lucide-react';
import { apiRequest, formatVND, getImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminMenuPage() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ tenMon: '', gia: '', maLoai: '', moTa: '', image: null });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [menuRes, catRes] = await Promise.all([
        apiRequest('/menu?includeHidden=true'),
        apiRequest('/menu/categories'),
      ]);
      setItems(menuRes.items || []);
      setCategories(catRes || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ tenMon: '', gia: '', maLoai: categories[0]?.maLoai || '', moTa: '', image: null });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      tenMon: item.tenMon,
      gia: String(item.gia),
      maLoai: String(item.maLoai || ''),
      moTa: item.moTa || '',
      image: null,
    });
    setModalOpen(true);
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await apiRequest('/menu/categories', { method: 'POST', body: { tenLoai: newCategory.trim() } });
      showToast('Đã thêm danh mục mới!', 'success');
      setNewCategory('');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmitDrink = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('tenMon', form.tenMon);
    fd.append('gia', form.gia);
    if (form.maLoai) fd.append('maLoai', form.maLoai);
    fd.append('moTa', form.moTa);
    if (form.image) fd.append('image', form.image);

    try {
      if (editing) {
        const res = await apiRequest(`/menu/${editing.maMon}`, {
          method: 'PUT',
          body: fd,
          isFormData: true,
        });
        showToast(res.message, 'success');
      } else {
        const res = await apiRequest('/menu', {
          method: 'POST',
          body: fd,
          isFormData: true,
        });
        showToast(res.message, 'success');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleStatus = async (item) => {
    try {
      if (item.trangThai) {
        const res = await apiRequest(`/menu/${item.maMon}`, { method: 'DELETE' });
        showToast(res.message, 'info');
      } else {
        await apiRequest(`/menu/${item.maMon}`, {
          method: 'PUT',
          body: { trangThai: true },
        });
        showToast(`Đã mở bán lại ${item.tenMon}!`, 'success');
      }
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
            <UtensilsCrossed className="w-7 h-7 text-amber-600" /> Quản lý Thực đơn
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Thêm món mới, upload ảnh, cập nhật giá hoặc tạm ngừng kinh doanh.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <form onSubmit={handleAddCategory} className="flex gap-1.5">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Thêm danh mục..."
              className="aura-input py-2 text-xs w-40"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl border border-espresso-900 text-xs font-bold hover:bg-espresso-900 hover:text-white"
            >
              + Loại
            </button>
          </form>

          <button onClick={openCreate} className="aura-btn-amber py-2 px-5 text-xs font-bold">
            <Plus className="w-4 h-4" /> Thêm món mới
          </button>
        </div>
      </div>

      {loading ? (
        <div className="aura-card p-10 text-center text-stone-500">Đang tải thực đơn...</div>
      ) : (
        <div className="aura-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="px-4 py-3">Món</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Giá</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((item) => (
                  <tr key={item.maMon} className="hover:bg-amber-50/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={getImageUrl(item.hinhAnh)}
                          alt={item.tenMon}
                          className="w-12 h-12 rounded-xl object-cover bg-stone-100 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-espresso-900">{item.tenMon}</div>
                          <div className="text-xs text-stone-400 line-clamp-1 max-w-xs">
                            {item.moTa}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-stone-600">
                      {item.tenLoai || '—'}
                    </td>
                    <td className="px-4 py-3 font-extrabold text-amber-700">
                      {formatVND(item.gia)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          item.trangThai
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {item.trangThai ? 'Đang bán' : 'Tạm ẩn'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          onClick={() => openEdit(item)}
                          className="p-2 rounded-lg hover:bg-amber-100 text-amber-700"
                          title="Chỉnh sửa"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleStatus(item)}
                          className={`p-2 rounded-lg ${
                            item.trangThai
                              ? 'hover:bg-red-100 text-red-600'
                              : 'hover:bg-emerald-100 text-emerald-600'
                          }`}
                          title={item.trangThai ? 'Ngừng kinh doanh' : 'Mở bán lại'}
                        >
                          {item.trangThai ? (
                            <Trash2 className="w-4 h-4" />
                          ) : (
                            <RotateCcw className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Add/Edit Drink */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitDrink}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="text-lg font-extrabold text-espresso-900">
                {editing ? `Sửa món: ${editing.tenMon}` : 'Thêm món mới'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">Tên món *</label>
              <input
                type="text"
                value={form.tenMon}
                onChange={(e) => setForm({ ...form, tenMon: e.target.value })}
                className="aura-input"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">Giá (VNĐ) *</label>
                <input
                  type="number"
                  min={0}
                  value={form.gia}
                  onChange={(e) => setForm({ ...form, gia: e.target.value })}
                  className="aura-input"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-600 block mb-1">Danh mục</label>
                <select
                  value={form.maLoai}
                  onChange={(e) => setForm({ ...form, maLoai: e.target.value })}
                  className="aura-input"
                >
                  <option value="">-- Chọn loại --</option>
                  {categories.map((c) => (
                    <option key={c.maLoai} value={c.maLoai}>
                      {c.tenLoai}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">Mô tả</label>
              <textarea
                rows={2}
                value={form.moTa}
                onChange={(e) => setForm({ ...form, moTa: e.target.value })}
                className="aura-input"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">Ảnh sản phẩm</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })}
                className="text-xs w-full"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 rounded-full border border-stone-300 text-sm font-semibold"
              >
                Hủy
              </button>
              <button type="submit" className="flex-1 aura-btn-primary py-2.5">
                {editing ? 'Lưu thay đổi' : 'Tạo món'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

