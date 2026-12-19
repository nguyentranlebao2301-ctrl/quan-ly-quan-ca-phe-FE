import { useEffect, useState } from 'react';
import { Users, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);

  const loadUsers = () => {
    apiRequest('/users')
      .then(setUsers)
      .catch((err) => showToast(err.message, 'error'));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleChange = async (id, role) => {
    try {
      const res = await apiRequest(`/users/${id}/role`, {
        method: 'PATCH',
        body: { role },
      });
      showToast(res.message, 'success');
      loadUsers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa tài khoản này?')) return;
    try {
      const res = await apiRequest(`/users/${id}`, { method: 'DELETE' });
      showToast(res.message, 'info');
      loadUsers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900 flex items-center gap-2.5">
          <Users className="w-7 h-7 text-amber-600" /> Quản lý Người dùng &amp; Phân quyền
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Phân vai trò Quản trị viên, Nhân viên, Khách hàng hoặc khóa tài khoản.
        </p>
      </div>

      <div className="aura-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-4 py-3">Tài khoản</th>
                <th className="px-4 py-3">Liên hệ</th>
                <th className="px-4 py-3">Điểm &amp; Hạng</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3 text-right">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => {
                const isSelf = currentUser?.maNguoiDung === u.maNguoiDung;
                return (
                  <tr key={u.maNguoiDung} className="hover:bg-amber-50/30">
                    <td className="px-4 py-3">
                      <div className="font-bold text-espresso-900">
                        {u.tenDangNhap} {isSelf && <span className="text-xs text-amber-600">(Bạn)</span>}
                      </div>
                      <div className="text-xs text-stone-400">ID #{u.maNguoiDung}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-600">
                      <div>{u.email || '—'}</div>
                      <div>{u.soDienThoai || '—'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-espresso-950"
                        style={{ backgroundColor: u.rank?.rankColor || '#CD7F32' }}
                      >
                        {u.rank?.rankName}
                      </span>
                      <span className="ml-2 text-xs font-bold text-stone-700">
                        {Number(u.diemTichLuy).toLocaleString('vi-VN')} đ
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isSelf}
                        value={u.vaiTro}
                        onChange={(e) => handleRoleChange(u.maNguoiDung, e.target.value)}
                        className="aura-input py-1.5 text-xs w-36 disabled:opacity-50"
                      >
                        <option value="Customer">Customer</option>
                        <option value="Employee">Employee</option>
                        <option value="Admin">Admin</option>
                        <option value="Blocked">Blocked</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.vaiTro !== 'Admin' && (
                        <button
                          onClick={() => handleDelete(u.maNguoiDung)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

