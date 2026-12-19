import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.vaiTro)) {
    return (
      <div className="max-w-lg mx-auto my-20 aura-card p-8 text-center">
        <h2 className="text-xl font-bold text-red-600 mb-2">Không có quyền truy cập</h2>
        <p className="text-stone-600 text-sm">
          Tài khoản <strong>{user.tenDangNhap}</strong> ({user.vaiTro}) không có quyền mở trang này.
        </p>
      </div>
    );
  }

  return children;
}

