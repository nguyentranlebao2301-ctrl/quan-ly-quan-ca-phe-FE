import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, ShieldCheck, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tenDangNhap, setTenDangNhap] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [loading, setLoading] = useState(false);

  const submitLogin = async (u, p) => {
    setLoading(true);
    try {
      const res = await login(u, p);
      showToast(`Chào mừng ${res.user.tenDangNhap} quay trở lại!`, 'success');
      navigate('/');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-[#C2B0DC]/45 via-[#FAF8FC] to-[#F2AFC0]/45">
      <div className="aura-card max-w-md w-full p-8 space-y-6">
        <div className="text-center space-y-1">
          <div className="font-display text-4xl font-extrabold text-[#231B2E]">Aura Cafe</div>
          <h1 className="text-lg font-bold text-[#4B3D60]">Đăng nhập tài khoản</h1>
          <p className="text-xs text-[#7D6B94]">Tích điểm thành viên &amp; đặt món nhanh chóng</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitLogin(tenDangNhap, matKhau);
          }}
          className="space-y-4"
        >
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Tên đăng nhập</label>
            <input
              type="text"
              value={tenDangNhap}
              onChange={(e) => setTenDangNhap(e.target.value)}
              className="aura-input"
              placeholder="Nhập tên đăng nhập..."
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Mật khẩu</label>
            <input
              type="password"
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              className="aura-input"
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" disabled={loading} className="aura-btn-primary w-full py-3">
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#F1EAF8] space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#9A8EAD] text-center">
            Đăng nhập nhanh tài khoản mẫu
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => submitLogin('admin', 'admin123')}
              className="py-2 rounded-2xl bg-[#C2B0DC]/45 font-bold text-[#231B2E] hover:bg-[#C2B0DC]"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => submitLogin('nhanvien', 'staff123')}
              className="py-2 rounded-2xl bg-[#B4D58A]/50 font-bold text-[#231B2E] hover:bg-[#B4D58A]"
            >
              Nhân viên
            </button>
            <button
              type="button"
              onClick={() => submitLogin('khachhang', '123456')}
              className="py-2 rounded-2xl bg-[#F2AFC0]/50 font-bold text-[#231B2E] hover:bg-[#F2AFC0]"
            >
              Khách hàng
            </button>
          </div>
        </div>

        <div className="flex justify-between text-xs text-[#7D6B94] pt-1">
          <Link to="/forgot" className="hover:text-[#231B2E] font-medium">
            Quên mật khẩu?
          </Link>
          <Link to="/register" className="text-[#8E6BBF] font-bold hover:underline">
            Chưa có tài khoản? Đăng ký
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    tenDangNhap: '',
    matKhau: '',
    email: '',
    soDienThoai: '',
    diaChi: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      showToast('Đăng ký tài khoản thành công!', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-[#B4D58A]/40 via-[#FAF8FC] to-[#F3DA8A]/45">
      <div className="aura-card max-w-md w-full p-8 space-y-5">
        <div className="text-center">
          <div className="font-display text-3xl font-extrabold text-[#231B2E]">
            Tạo tài khoản Aura Cafe
          </div>
          <p className="text-xs text-[#7D6B94] mt-1">Bắt đầu tích điểm thành viên ngay hôm nay</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Tên đăng nhập *</label>
            <input
              type="text"
              value={form.tenDangNhap}
              onChange={(e) => setForm({ ...form, tenDangNhap: e.target.value })}
              className="aura-input"
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Mật khẩu *</label>
            <input
              type="password"
              value={form.matKhau}
              onChange={(e) => setForm({ ...form, matKhau: e.target.value })}
              className="aura-input"
              minLength={4}
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="aura-input"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Số điện thoại</label>
            <input
              type="text"
              value={form.soDienThoai}
              onChange={(e) => setForm({ ...form, soDienThoai: e.target.value })}
              className="aura-input"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Địa chỉ mặc định</label>
            <input
              type="text"
              value={form.diaChi}
              onChange={(e) => setForm({ ...form, diaChi: e.target.value })}
              className="aura-input"
            />
          </div>
          <button type="submit" disabled={loading} className="aura-btn-primary w-full py-3">
            {loading ? 'Đang đăng ký...' : 'Đăng ký ngay'}
          </button>
        </form>

        <p className="text-center text-xs text-[#7D6B94]">
          Đã có tài khoản?{' '}
          <Link to="/login" className="text-[#8E6BBF] font-bold hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPage() {
  const { showToast } = useToast();
  const [tenDangNhap, setTenDangNhap] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/auth/forgot', { method: 'POST', body: { tenDangNhap } });
      setMsg(res.message);
      showToast('Đã gửi yêu cầu khôi phục!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-[#F3DA8A]/35 via-[#FAF8FC] to-[#C2B0DC]/40">
      <div className="aura-card max-w-md w-full p-8 space-y-5">
        <div className="text-center space-y-1">
          <KeyRound className="w-10 h-10 text-[#8E6BBF] mx-auto" />
          <h1 className="font-display text-2xl font-extrabold text-[#231B2E]">Quên mật khẩu</h1>
        </div>
        {msg && (
          <div className="p-3 rounded-2xl bg-[#F2F8EA] border border-[#B4D58A] text-[#2F4F15] text-xs">
            {msg}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={tenDangNhap}
            onChange={(e) => setTenDangNhap(e.target.value)}
            placeholder="Nhập tên đăng nhập đã đăng ký..."
            className="aura-input"
            required
          />
          <button type="submit" className="aura-btn-primary w-full py-2.5">
            Gửi yêu cầu khôi phục
          </button>
        </form>
        <div className="text-center text-xs">
          <Link to="/login" className="text-[#8E6BBF] font-bold hover:underline">
            ← Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState(user?.email || '');
  const [soDienThoai, setSoDienThoai] = useState(user?.soDienThoai || '');
  const [diaChi, setDiaChi] = useState(user?.diaChi || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: { email, soDienThoai, diaChi, oldPassword, newPassword },
      });
      setUser(res.user);
      setOldPassword('');
      setNewPassword('');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="rounded-[2rem] p-6 bg-gradient-to-br from-[#C2B0DC] to-[#F2AFC0] text-white space-y-4 h-fit shadow-[0_14px_36px_rgba(142,107,191,0.22)]">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-[0.2em] font-bold blendy-ui-text">
            Aura Member
          </span>
          <Award className="w-6 h-6 text-white" />
        </div>
        <div>
          <div className="font-display text-2xl font-extrabold blendy-ui-text">
            {user.tenDangNhap}
          </div>
          <div className="text-xs text-white/90 flex items-center gap-1 mt-0.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Vai trò: {user.vaiTro}
          </div>
        </div>

        <div className="pt-2">
          <div className="flex justify-between text-xs mb-1 font-bold blendy-ui-text">
            <span>Hạng {user.rank?.rankName}</span>
            <span>
              {Number(user.diemTichLuy).toLocaleString('vi-VN')} /{' '}
              {Number(user.rank?.nextThreshold).toLocaleString('vi-VN')} điểm
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${user.rank?.progress || 0}%` }}
            />
          </div>
          <p className="text-[11px] text-white/95 mt-2">
            Ưu đãi hiện tại: Giảm tự động{' '}
            <strong>{Math.round((user.rank?.discountRate || 0) * 100)}%</strong> mỗi đơn hàng.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="aura-card p-6 md:col-span-2 space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-[#231B2E]">Thông tin tài khoản</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="aura-input"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#4B3D60] block mb-1">Số điện thoại</label>
            <input
              type="text"
              value={soDienThoai}
              onChange={(e) => setSoDienThoai(e.target.value)}
              className="aura-input"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-[#4B3D60] block mb-1">Địa chỉ giao hàng</label>
          <input
            type="text"
            value={diaChi}
            onChange={(e) => setDiaChi(e.target.value)}
            className="aura-input"
          />
        </div>

        <div className="pt-3 border-t border-[#F1EAF8] space-y-3">
          <h3 className="text-sm font-bold text-[#231B2E]">Đổi mật khẩu (tùy chọn)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Mật khẩu hiện tại"
              className="aura-input"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mật khẩu mới"
              className="aura-input"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="aura-btn-primary">
          {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </form>
    </div>
  );
}
