import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getGuestSessionId, getToken, setToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      setToken('');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (tenDangNhap, matKhau) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { tenDangNhap, matKhau, guestSessionId: getGuestSessionId() },
    });
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: payload,
    });
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    setToken('');
    setUser(null);
  };

  const isAdmin = user?.vaiTro === 'Admin';
  const isStaff = user?.vaiTro === 'Admin' || user?.vaiTro === 'Employee';

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin, isStaff, login, register, logout, refreshUser, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

