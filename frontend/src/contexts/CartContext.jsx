import React, { createContext, useContext, useEffect, useState } from 'react';
import { menuItems } from '../mockData';

const CartContext = createContext(null);

const STORAGE_KEY = 'adukes-kitchen:cart';

function priceFor(item, size) {
  return item.sizePrices && size && item.sizePrices[size] != null
    ? item.sizePrices[size]
    : item.price;
}

// Only Menu Item ids, Sizes and quantities are saved. Names and prices are
// looked up from the current menu on load, so a saved Cart never shows a
// stale price, and lines whose Menu Item or Size no longer exists are dropped.
function loadCart() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.flatMap(({ id, size, quantity }) => {
      const item = menuItems.find((m) => m.id === id);
      const sizeOk = size == null ? !item?.sizes?.length : item?.sizes?.includes(size);
      if (!item || !sizeOk || !Number.isInteger(quantity) || quantity < 1) return [];
      return [{ ...item, size: size ?? null, quantity, price: priceFor(item, size) }];
    });
  } catch {
    return [];
  }
}

function saveCart(cart) {
  try {
    const saved = cart.map(({ id, size, quantity }) => ({ id, size, quantity }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Storage full or blocked: the Cart still works for this visit.
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  const addToCart = (item, options = {}) => {
    const { size = null, quantity = 1, unitPrice } = options;
    const price = unitPrice != null ? unitPrice : priceFor(item, size);
    const lineItem = { ...item, size, quantity, price };
    setCart((prev) => [...prev, lineItem]);
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) {
      setCart((prev) => prev.filter((_, i) => i !== index));
      return;
    }
    setCart((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + (item.quantity ?? 1), 0);

  const value = {
    cart,
    cartCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
