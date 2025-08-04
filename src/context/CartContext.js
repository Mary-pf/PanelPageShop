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

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("loginToken");

    if (!token) {
      // اگر توکن نیست، سبد خرید رو از localStorage بخون و مستقیم بذار تو state
      try {
        const stored = localStorage.getItem("cart");
        if (stored) {
          setCartItems(JSON.parse(stored));
        } else {
          setCartItems([]);
        }
      } catch (e) {
        console.error("خطا در بارگذاری cart از localStorage:", e);
        setCartItems([]);
      }
      return;
    }

    // اگر لاگین هست از سرور بگیر
    const fetchCartFromServer = async () => {
      setLoading(true);
      try {
        const res = await axios.get("https://api.braintest.ir/v1/pay/cart/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data?.cart?.details) {
          setCartItems(
            res.data.cart.details.map((item) => ({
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
        setCartItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCartFromServer();
  }, [typeof window !== "undefined" && localStorage.getItem("loginToken")]);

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

  // هماهنگ‌سازی چند تب: اگر تو تب دیگه localStorage تغییر کرد، اینجا هم آپدیت کن
  useEffect(() => {
    const onStorageChange = (e) => {
      if (e.key === "cart") {
        if (e.newValue) setCartItems(JSON.parse(e.newValue));
        else setCartItems([]);
      }
    };
    window.addEventListener("storage", onStorageChange);
    return () => window.removeEventListener("storage", onStorageChange);
  }, []);

  const addToCart = (exam) => {
    setCartItems((prev) => {
      const idStr = String(exam.id);
      const exists = prev.some((item) => item.id === idStr);
      if (exists) {
        // اگر محصول هست، کاری نکن (مقدار تغییر نکنه)
        return prev;
      } else {
        const newExam = { ...exam, id: idStr, quantity: 1 };
        return [...prev, newExam];
      }
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const updateQuantity = (id, quantity) => {
    setCartItems((prev) =>
      quantity <= 0
        ? prev.filter((item) => item.id !== id)
        : prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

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
