"use client";

import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart باید داخل CartProvider استفاده شود.");
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // دریافت سبد خرید از سرور
  const fetchCartFromServer = async () => {
    setLoading(true);
    const token = localStorage.getItem("loginToken");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const response = await axios.get(
        "https://api.braintest.ir/v1/pay/cart/",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const serverData = response.data.cart.details || [];
      const items = serverData.map(item => ({
        token: item.token,
        id: item.id,
        title: item.title,
        price: item.price,
        quantity: item.count,
      }));
      setCartItems(items);
    } catch (error) {
      console.error("خطا در دریافت سبد خرید از سرور:", error);
    } finally {
      setLoading(false);
    }
  };

  // بارگذاری اولیه
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("cart");
      if (stored) setCartItems(JSON.parse(stored));
    }
    fetchCartFromServer();
  }, []);

  // ذخیره در localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("cart", JSON.stringify(cartItems));
    }
  }, [cartItems]);

  // افزودن آیتم به سبد
  const addToCart = async exam => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === exam.id);
      if (existing) {
        return prev.map(item =>
          item.id === exam.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...exam, quantity: 1 }];
    });
    const token = localStorage.getItem("loginToken");
    if (!token) return;
    try {
      await axios.put(
        `https://api.braintest.ir/v1/pay/cart/${exam.token}`,
        { count: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error("خطا در بروزرسانی سبد خرید (add):", error);
    }
  };

  // حذف یا کاهش تعداد آیتم
  const removeFromCart = async tokenId => {
    setCartItems(prev =>
      prev
        .map(item =>
          item.token === tokenId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter(item => item.quantity > 0)
    );
    const token = localStorage.getItem("loginToken");
    if (!token) return;
    try {
      await axios.put(
        `https://api.braintest.ir/v1/pay/cart/${tokenId}`,
        { count: -1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error("خطا در بروزرسانی سبد خرید (remove):", error);
    }
  };

  // بروزرسانی تعداد آیتم
  const updateQuantity = async (tokenId, quantity) => {
    if (quantity <= 0) {
      await clearCartItem(tokenId);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.token === tokenId ? { ...item, quantity } : item
      )
    );
    const token = localStorage.getItem("loginToken");
    if (!token) return;
    try {
      await axios.put(
        `https://api.braintest.ir/v1/pay/cart/${tokenId}`,
        { count: quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error("خطا در بروزرسانی سبد خرید (update):", error);
    }
  };

  // حذف کامل آیتم از سبد
  const clearCartItem = async tokenId => {
    setCartItems(prev => prev.filter(item => item.token !== tokenId));
    const token = localStorage.getItem("loginToken");
    if (!token) return;
    try {
      await axios.delete(
        `https://api.braintest.ir/v1/pay/cart/${tokenId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error("خطا در حذف آیتم از سبد (clearCartItem):", error);
    }
  };

  // پاک کردن کل سبد
  const clearCart = async () => {
    setCartItems([]);
    const token = localStorage.getItem("loginToken");
    if (!token) return;
    try {
      await axios.delete(
        "https://api.braintest.ir/v1/pay/cart/",
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error("خطا در حذف کل سبد (clearCart):", error);
    }
  };

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // ارسال همه آیتم‌ها برای تسویه
  const sendCartToServer = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) return false;
    try {
      const requests = cartItems.map(item => {
        const [handler_id, id] = item.id.split("/");
        return axios.post(
          "https://api.braintest.ir/v1/pay/cart/",
          { handler_id, data: { id, count: item.quantity } },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      });
      await Promise.all(requests);
      return true;
    } catch (error) {
      console.error("خطا در ارسال سبد خرید برای تسویه:", error);
      return false;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        clearCartItem,
        totalPrice,
        sendCartToServer,
        fetchCartFromServer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
