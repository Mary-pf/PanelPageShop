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
  const [loading, setLoading] = useState(false);

  // دریافت سبد خرید از سرور هنگام لود شدن کامپوننت (اگر توکن موجود بود)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const fetchCartFromServer = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        if (typeof window !== "undefined") {
          try {
            const stored = localStorage.getItem("cart");
            setCartItems(
              stored
                ? JSON.parse(stored).map(item => ({ ...item, id: String(item.id) }))
                : []
            );
          } catch (e) {
            console.error("خطا در بارگذاری cart از localStorage:", e);
            setCartItems([]);
          }
        }
        return;
      }

      setLoading(true);
      try {
        const res = await axios.get("https://api.braintest.ir/v1/pay/cart/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data?.cart?.details) {
          setCartItems(
            res.data.cart.details.map(item => ({
              id: String(item.id),
              title: item.title,
              price: item.price,
              quantity: item.count,
              productToken: item.token,
              image: item.image || "",
            }))
          );
        } else {
          setCartItems([]);
        }
      } catch (error) {
        console.error("خطا در دریافت سبد خرید از سرور:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCartFromServer();
  }, []);

  // ذخیره خودکار در localStorage هنگامی که cartItems تغییر می‌کند
  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("loginToken");
    if (!token) {
      try {
        localStorage.setItem("cart", JSON.stringify(cartItems));
      } catch (e) {
        console.error("خطا در ذخیره‌سازی cart به localStorage:", e);
      }
    }
  }, [cartItems]);

  // افزودن یک محصول به سبد به‌صورت محلی
  const addToCart = (exam) => {
    setCartItems((prev) => {
      const idStr = String(exam.id);
      const existing = prev.find((item) => item.id === idStr);
      const newExam = { ...exam, id: idStr, quantity: 1 };
      return existing
        ? prev.map((item) =>
            item.id === idStr
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [...prev, newExam];
    });
  };

  // حذف یا کاهش تعداد یک محصول به‌صورت محلی
  const removeFromCart = (id) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // به‌روزرسانی دقیق تعداد یک محصول به‌صورت محلی
  const updateQuantity = (id, quantity) => {
    setCartItems((prev) =>
      quantity <= 0
        ? prev.filter((item) => item.id !== id)
        : prev.map((item) =>
            item.id === id ? { ...item, quantity } : item
          )
    );
  };

  // پاک کردن کل سبد به‌صورت محلی
  const clearCart = () => {
    setCartItems([]);
  };

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalPrice,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
