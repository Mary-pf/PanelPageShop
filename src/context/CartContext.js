"use client";

import React, { createContext, useState, useContext, useEffect, useRef } from "react";
import axios from "axios";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart باید داخل CartProvider استفاده شود.");
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // نگهداری توکن در یک state تا بتونیم وابستگی‌ها رو درست مدیریت کنیم
  const [token, setToken] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("loginToken") : null,
  );

  // ref برای دسترسی به مقدار آخر cart داخل async callbacks
  const cartRef = useRef(cartItems);
  useEffect(() => {
    cartRef.current = cartItems;
  }, [cartItems]);

  // utility: دیسپچ کردن event برای اطلاع‌رسانی بقیه (یا برای کدهایی که هنوز localStorage میخونن)
  const emitCartEvent = (items) => {
    try {
      window.dispatchEvent(new CustomEvent("cart:updated", { detail: { items } }));
    } catch (e) {
      // fallback ساده: ست کردن localStorage
      try {
        localStorage.setItem("cart", JSON.stringify(items));
      } catch (err) {}
    }
  };

  // --- بارگذاری اولیه سبد خرید (بسته به وجود توکن)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const fetchCartFromServer = async (currentToken) => {
      if (!currentToken) {

        try {
          const stored = localStorage.getItem("cart");
          setCartItems(stored ? JSON.parse(stored) : []);
        } catch (e) {
          console.error("خطا در بارگذاری cart از localStorage:", e);
          setCartItems([]);
        }
        return;
      }

      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/pay/cart/`, {
          headers: { Authorization: `Bearer ${currentToken}` },
        });
        const details = res.data.cart?.details || [];
        const formatted = details.map((item) => ({
          id: String(item.id),
          title: item.title,
          price: item.price,
          quantity: item.count || 1,
          productToken: item.token || null,
          image: item.image || "",
          handler_id: item.handler_id || "record",
          handler_data: item.handler_data || {},
        }));
        setCartItems(formatted);
      } catch (error) {
        console.error("خطا در دریافت سبد خرید از سرور:", error);
        setCartItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCartFromServer(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]); // وقتی token تغییر کنه دوباره لود کن

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!token) {
      try {
        localStorage.setItem("cart", JSON.stringify(cartItems));
      } catch (e) {
        console.error("خطا در ذخیره‌سازی cart به localStorage:", e);
      }
    }
    emitCartEvent(cartItems);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItems]);

  // listen به storage برای sync بین تب‌ها (برای توکن و cart)
  useEffect(() => {
    const onStorageChange = (e) => {
      if (e.key === "cart") {
        if (e.newValue) setCartItems(JSON.parse(e.newValue));
        else setCartItems([]);
      } else if (e.key === "loginToken") {
        setToken(e.newValue);
      }
    };
    window.addEventListener("storage", onStorageChange);
    return () => window.removeEventListener("storage", onStorageChange);
  }, []);

  // helper برای قرار دادن/merge کردن آیتم جدید
  const addToCart = (exam) => {
    setCartItems((prev) => {
      const idStr = String(exam.id);
      const existing = prev.find((item) => item.id === idStr);

      if (existing) {
        return prev.map((item) =>
          item.id === idStr ? { ...item, quantity: exam.quantity ?? item.quantity } : item,
        );
      } else {
        const newExam = {
          ...exam,
          id: idStr,
          quantity: exam.quantity || 1,
          handler_id: exam.handler_id || exam.handler || "record",
          handler_data: exam.handler_data || {},
          productToken: exam.token || null,
        };
        return [...prev, newExam];
      }
    });
  };

  // removeFromCart: از روش optimistic update استفاده شده، و در صورت خطای سرور revert می‌کنیم
  const removeFromCart = async (id) => {
    const idStr = String(id);
    const prevSnapshot = cartRef.current;
    const product = prevSnapshot.find((item) => item.id === idStr);
    if (!product) {
      console.warn("محصول برای حذف یافت نشد");
      return;
    }


    const newItems = prevSnapshot
      .map((item) => (item.id === idStr ? { ...item, quantity: item.quantity - 1 } : item))
      .filter((item) => item.quantity > 0);

    setCartItems(newItems);

    // اگر لاگین نباشه فقط همون local update کافی بود
    if (!token) {
      console.warn("توکن ورود موجود نیست، فقط محلی آپدیت شد.");
      return;
    }

    if (!product.productToken) {
      console.warn("productToken محصول موجود نیست");
      return;
    }

    try {
      await axios.delete(`${API_BASE}/pay/cart/${product.productToken}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // موفقیت -> کاری نیاز نیست (قبلاً state را آپدیت کردیم)
    } catch (error) {
      console.error("خطا در حذف محصول از سرور:", error);
      // revert state به snapshot قبلی (یا می‌تونیم از سرور دوباره fetch کنیم)
      setCartItems(prevSnapshot);
      // همچنین می‌تونیم کاربر رو اطلاع بدیم
    }
  };

  // updateQuantity: اگر quantity<=0 حذف کن، در غیر این صورت PUT به سرور (با optimistic update و revert در صورت خطا)
  const updateQuantity = async (id, quantity) => {
    const idStr = String(id);
    const prevSnapshot = cartRef.current;
    const product = prevSnapshot.find((item) => item.id === idStr);
    if (!product) {
      console.warn("محصول یافت نشد در سبد خرید");
      return;
    }

    if (quantity <= 0) {
      // حذف از state
      const filtered = prevSnapshot.filter((i) => i.id !== idStr);
      setCartItems(filtered);

      if (token && product.productToken) {
        try {
          await axios.delete(`${API_BASE}/pay/cart/${product.productToken}/`, {
            headers: { Authorization: `Bearer ${token}` },
          });
        } catch (error) {
          console.error("خطا در حذف محصول از سرور:", error);
          setCartItems(prevSnapshot); // revert
        }
      }
      return;
    }

    // optimistic update
    const updated = prevSnapshot.map((item) => (item.id === idStr ? { ...item, quantity } : item));
    setCartItems(updated);

    if (!token) {
      console.warn("توکن ورود موجود نیست، فقط محلی آپدیت شد.");
      return;
    }

    if (!product.handler_id || !product.productToken) {
      console.warn("handler_id یا توکن محصول موجود نیست", product);
      return;
    }

    try {
      await axios.put(
        `${API_BASE}/pay/cart/${product.productToken}/`,
        {
          handler_id: product.handler_id,
          data: { id: product.handler_data?.id || product.id, count: quantity },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
    } catch (error) {
      console.error("خطا در آپدیت تعداد محصول:", error);
      setCartItems(prevSnapshot); // revert در صورت خطا
    }
  };

  const clearCart = () => {
    setCartItems([]);
    // اگر توکن هست میشه endpoint پاکسازی سرور رو هم صدا زد (در صورت وجود API)
  };

  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = cartItems.reduce((s, i) => s + (i.quantity || 0), 0);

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
        count,
        setToken, // در صورت نیاز (مثلاً بعد از لاگین/لاگ‌اوت) می‌توانید توکن را ست کنید
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
