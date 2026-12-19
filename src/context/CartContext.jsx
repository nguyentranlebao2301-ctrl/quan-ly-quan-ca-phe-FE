import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [activeTable, setActiveTable] = useState(() => {
    const saved = sessionStorage.getItem('aura_active_table');
    return saved ? Number(saved) : 0;
  });
  const [cart, setCart] = useState({ maHoaDon: null, maBan: 0, items: [], subtotal: 0, totalCount: 0 });
  const [loading, setLoading] = useState(false);

  const selectTable = useCallback((maBan) => {
    const id = Number(maBan) || 0;
    setActiveTable(id);
    if (id > 0) sessionStorage.setItem('aura_active_table', String(id));
    else sessionStorage.removeItem('aura_active_table');
  }, []);

  const refreshCart = useCallback(
    async (overrideTable) => {
      const targetTable = overrideTable !== undefined ? Number(overrideTable) || 0 : activeTable;
      setLoading(true);
      try {
        const data = await apiRequest(`/orders/cart?maBan=${targetTable}`);
        setCart(data);
        return data;
      } catch {
        return null;
      } finally {
        setLoading(false);
      }
    },
    [activeTable]
  );

  useEffect(() => {
    if (!user && activeTable > 0) {
      selectTable(0);
      return;
    }
    refreshCart();
  }, [refreshCart, user]);

  const addToCart = async (payload) => {
    const targetTable = payload.maBan !== undefined ? Number(payload.maBan) || 0 : activeTable;
    const res = await apiRequest('/orders/cart/add', {
      method: 'POST',
      body: { ...payload, maBan: targetTable },
    });
    await refreshCart(targetTable);
    return res;
  };

  const updateItemQty = async (maChiTiet, adjustment) => {
    await apiRequest(`/orders/cart/item/${maChiTiet}`, {
      method: 'PATCH',
      body: { adjustment },
    });
    await refreshCart();
  };

  const removeItem = async (maChiTiet) => {
    await apiRequest(`/orders/cart/item/${maChiTiet}`, { method: 'DELETE' });
    await refreshCart();
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        activeTable,
        selectTable,
        refreshCart,
        addToCart,
        updateItemQty,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

