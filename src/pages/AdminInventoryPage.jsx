import { useEffect, useState } from 'react';
import { Package, Plus, Trash2, FlaskConical, ArrowDownToLine } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AdminInventoryPage() {
  const { showToast } = useToast();

  const [tab, setTab] = useState('stock');
  const [ingredients, setIngredients] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [selectedDrinkId, setSelectedDrinkId] = useState('');
  const [recipes, setRecipes] = useState([]);

  const [newNL, setNewNL] = useState({ tenNL: '', soLuongTon: '', donViTinh: 'Kg' });
  const [importInputs, setImportInputs] = useState({});
  const [recipeForm, setRecipeForm] = useState({ maNL: '', soLuong: '' });

  const loadBase = async () => {
    try {
      const [nlRes, menuRes] = await Promise.all([
        apiRequest('/inventory'),
        apiRequest('/menu?includeHidden=true'),
      ]);
      setIngredients(nlRes);
      setDrinks(menuRes.items || []);
      if (!selectedDrinkId && menuRes.items?.[0]) {
        setSelectedDrinkId(String(menuRes.items[0].maMon));
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const loadRecipes = async (maMon) => {
    if (!maMon) return;
    try {
      const data = await apiRequest(`/inventory/recipes/${maMon}`);
      setRecipes(data);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  useEffect(() => {
    loadBase();
  }, []);

  useEffect(() => {
    if (selectedDrinkId) loadRecipes(selectedDrinkId);
  }, [selectedDrinkId]);

  const handleAddIngredient = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/inventory', {
        method: 'POST',
        body: {
          tenNL: newNL.tenNL,
          soLuongTon: Number(newNL.soLuongTon) || 0,
          donViTinh: newNL.donViTinh,
        },
      });
      showToast(res.message, 'success');
      setNewNL({ tenNL: '', soLuongTon: '', donViTinh: 'Kg' });
      loadBase();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleImport = async (maNL) => {
    const qty = Number(importInputs[maNL]);
    if (!qty || qty <= 0) return showToast('Nhập số lượng > 0!', 'error');
    try {
      const res = await apiRequest(`/inventory/${maNL}/import`, {
        method: 'POST',
        body: { soLuongThem: qty },
      });
      showToast(res.message, 'success');
      setImportInputs((prev) => ({ ...prev, [maNL]: '' }));
      loadBase();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteIngredient = async (maNL) => {
    if (!window.confirm('Xóa nguyên liệu này (sẽ xóa cả định mức liên quan)?')) return;
    try {
      const res = await apiRequest(`/inventory/${maNL}`, { method: 'DELETE' });
      showToast(res.message, 'info');
      loadBase();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddRecipe = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/inventory/recipes', {
        method: 'POST',
        body: {
          maMon: Number(selectedDrinkId),
          maNL: Number(recipeForm.maNL),
          soLuong: Number(recipeForm.soLuong),
        },
      });
      showToast(res.message, 'success');
      setRecipeForm({ maNL: '', soLuong: '' });
      loadRecipes(selectedDrinkId);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteRecipe = async (maDinhMuc) => {
    try {
      await apiRequest(`/inventory/recipes/${maDinhMuc}`, { method: 'DELETE' });
      showToast('Đã xóa thành phần khỏi công thức!', 'info');
      loadRecipes(selectedDrinkId);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
            <Package className="w-7 h-7 text-amber-600" /> Kho Nguyên liệu &amp; Công thức
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Tồn kho tự động trừ theo công thức định mức mỗi khi hóa đơn được xác nhận thanh toán.
          </p>
        </div>

        <div className="flex gap-2 bg-white p-1.5 rounded-full border border-stone-200">
          <button
            onClick={() => setTab('stock')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              tab === 'stock' ? 'bg-espresso-900 text-amber-400' : 'text-stone-600'
            }`}
          >
            Tồn kho ({ingredients.length})
          </button>
          <button
            onClick={() => setTab('recipes')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition flex items-center gap-1 ${
              tab === 'recipes' ? 'bg-espresso-900 text-amber-400' : 'text-stone-600'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" /> Định mức pha chế
          </button>
        </div>
      </div>

      {tab === 'stock' ? (
        <div className="space-y-6">
          <form
            onSubmit={handleAddIngredient}
            className="aura-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-stone-600 block mb-1">Tên nguyên liệu</label>
              <input
                type="text"
                value={newNL.tenNL}
                onChange={(e) => setNewNL({ ...newNL, tenNL: e.target.value })}
                placeholder="Vd: Hạt Arabica, Sữa tươi..."
                className="aura-input"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block mb-1">Tồn ban đầu &amp; ĐVT</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={newNL.soLuongTon}
                  onChange={(e) => setNewNL({ ...newNL, soLuongTon: e.target.value })}
                  placeholder="0"
                  className="aura-input"
                  required
                />
                <input
                  type="text"
                  value={newNL.donViTinh}
                  onChange={(e) => setNewNL({ ...newNL, donViTinh: e.target.value })}
                  className="aura-input w-24"
                  required
                />
              </div>
            </div>
            <button type="submit" className="aura-btn-amber py-2.5 font-bold">
              <Plus className="w-4 h-4" /> Thêm nguyên liệu
            </button>
          </form>

          <div className="aura-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                  <tr>
                    <th className="px-4 py-3">Nguyên liệu</th>
                    <th className="px-4 py-3">Số lượng tồn</th>
                    <th className="px-4 py-3">Nhập kho nhanh</th>
                    <th className="px-4 py-3 text-right">Xóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {ingredients.map((nl) => {
                    const low = nl.soLuongTon < 5;
                    return (
                      <tr key={nl.maNL} className="hover:bg-amber-50/30">
                        <td className="px-4 py-3 font-bold text-espresso-900">{nl.tenNL}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              low ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {nl.soLuongTon} {nl.donViTinh}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 max-w-xs">
                            <input
                              type="number"
                              step="0.1"
                              min="0.1"
                              value={importInputs[nl.maNL] || ''}
                              onChange={(e) =>
                                setImportInputs({ ...importInputs, [nl.maNL]: e.target.value })
                              }
                              placeholder={`+ ${nl.donViTinh}`}
                              className="aura-input py-1.5 text-xs w-28"
                            />
                            <button
                              onClick={() => handleImport(nl.maNL)}
                              className="aura-btn-primary py-1.5 px-3 text-xs"
                            >
                              <ArrowDownToLine className="w-3.5 h-3.5" /> Nhập
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleDeleteIngredient(nl.maNL)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="aura-card p-4 space-y-2 max-h-[540px] overflow-y-auto">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 px-2 pb-1">
              Chọn món để cấu hình định mức
            </h3>
            {drinks.map((d) => (
              <button
                key={d.maMon}
                onClick={() => setSelectedDrinkId(String(d.maMon))}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  String(d.maMon) === selectedDrinkId
                    ? 'bg-espresso-900 text-amber-400'
                    : 'hover:bg-stone-100 text-espresso-900'
                }`}
              >
                {d.tenMon}
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 space-y-4">
            <form
              onSubmit={handleAddRecipe}
              className="aura-card p-5 flex flex-wrap gap-3 items-end"
            >
              <div className="flex-1 min-w-[200px]">
                <label className="text-xs font-bold text-stone-600 block mb-1">Nguyên liệu</label>
                <select
                  value={recipeForm.maNL}
                  onChange={(e) => setRecipeForm({ ...recipeForm, maNL: e.target.value })}
                  className="aura-input"
                  required
                >
                  <option value="">-- Chọn nguyên liệu --</option>
                  {ingredients.map((nl) => (
                    <option key={nl.maNL} value={nl.maNL}>
                      {nl.tenNL} ({nl.donViTinh})
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-36">
                <label className="text-xs font-bold text-stone-600 block mb-1">
                  Định lượng / 1 ly
                </label>
                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  value={recipeForm.soLuong}
                  onChange={(e) => setRecipeForm({ ...recipeForm, soLuong: e.target.value })}
                  placeholder="0.025"
                  className="aura-input"
                  required
                />
              </div>
              <button type="submit" className="aura-btn-amber py-2.5 font-bold">
                <Plus className="w-4 h-4" /> Lưu công thức
              </button>
            </form>

            <div className="aura-card p-5 space-y-3">
              <h3 className="font-bold text-espresso-900">
                Thành phần định mức ({recipes.length})
              </h3>
              {recipes.length === 0 ? (
                <p className="text-sm text-stone-400 py-4 text-center">
                  Món này chưa có định mức nguyên liệu.
                </p>
              ) : (
                recipes.map((r) => (
                  <div
                    key={r.maDinhMuc}
                    className="flex items-center justify-between border-b border-stone-100 pb-2.5 last:border-0"
                  >
                    <div>
                      <div className="font-bold text-sm text-espresso-900">{r.tenNL}</div>
                      <div className="text-xs text-stone-500">
                        Tiêu hao: <strong className="text-amber-700">{r.soLuong} {r.donViTinh}</strong> / ly
                        (Tồn hiện tại: {r.soLuongTon} {r.donViTinh})
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteRecipe(r.maDinhMuc)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

