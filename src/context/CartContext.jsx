import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'buyer_cart';
const CartContext = createContext(null);

function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && Array.isArray(saved.items)) return saved;
  } catch {
    // ignore a corrupt saved cart
  }
  return { shop: null, items: [] };
}

// One cart for one shop at a time (an order belongs to a single shop).
// Saved to localStorage so a reload or a trip through login keeps it.
// Item: { key, requested_name, quantity, product_id | null, price | null }
export function CartProvider({ children }) {
  const [state, setState] = useState(loadSaved);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full/blocked: the cart still works for this session
    }
  }, [state]);

  const startShoppingAt = useCallback((shop) => {
    setState((cur) =>
      cur.shop && cur.shop.id === shop.id ? { ...cur, shop } : { shop, items: [] }
    );
  }, []);

  const addProduct = useCallback((product) => {
    setState((cur) => {
      const existing = cur.items.find((i) => i.product_id === product.id);
      const items = existing
        ? cur.items.map((i) => (i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i))
        : [
            ...cur.items,
            { key: product.id, requested_name: product.product_name, quantity: 1, product_id: product.id, price: product.price },
          ];
      return { ...cur, items };
    });
  }, []);

  const addCustomItem = useCallback((name, quantity = 1) => {
    const trimmed = name.trim().slice(0, 200);
    if (!trimmed) return;
    setState((cur) => ({
      ...cur,
      items: [
        ...cur.items,
        { key: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, requested_name: trimmed, quantity, product_id: null, price: null },
      ],
    }));
  }, []);

  const setQuantity = useCallback((key, quantity) => {
    setState((cur) => ({
      ...cur,
      items:
        quantity <= 0
          ? cur.items.filter((i) => i.key !== key)
          : cur.items.map((i) => (i.key === key ? { ...i, quantity: Math.min(quantity, 10000) } : i)),
    }));
  }, []);

  const clearCart = useCallback(() => setState({ shop: null, items: [] }), []);

  const value = useMemo(() => {
    const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
    const knownTotal = state.items.reduce((sum, i) => sum + (i.price != null ? i.price * i.quantity : 0), 0);
    const hasUnpriced = state.items.some((i) => i.price == null);
    return { ...state, itemCount, knownTotal, hasUnpriced, startShoppingAt, addProduct, addCustomItem, setQuantity, clearCart };
  }, [state, startShoppingAt, addProduct, addCustomItem, setQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
