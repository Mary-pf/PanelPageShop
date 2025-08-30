"use client";

import React, { createContext, useState, useContext, useEffect } from "react";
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

  // بارگذاری اولیه سبد خرید
  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("loginToken");

    if (!token) {
      // بدون توکن: از localStorage بخون
      try {
        const stored = localStorage.getItem("cart");
        if (stored) setCartItems(JSON.parse(stored));
        else setCartItems([]);
      } catch (e) {
        console.error("خطا در بارگذاری cart از localStorage:", e);
        setCartItems([]);
      }
      return;
    }

    // با توکن: از سرور بگیر و همه دسته‌ها رو ترکیب کن
    const fetchCartFromServer = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/pay/cart/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // *** تغییر اصلی این خط: به جای res.data.products از res.data.cart.details استفاده کردم ***
        const details = res.data.cart?.details || [];

        // *** تغییر در اینجا: به جای چند دسته‌بندی مختلف، مستقیم روی details مپ کردم ***
        const formatted = details.map((item) => ({
          id: String(item.id),
          title: item.title,
          price: item.price,
          quantity: item.count || 1,
          // *** اینجا productToken را از item.token می‌گیریم ***
          productToken: item.token || null,
          image: item.image || "",
          // اگر توکن handler_id یا handler_data نداری، مقدار پیشفرض می‌ذاری
          handler_id: item.handler_id || "record",
          handler_data: item.handler_data || {},
        }));

        setCartItems(formatted);
        console.log("سبد خرید بارگذاری شد:", formatted);
      } catch (error) {
        console.error("خطا در دریافت سبد خرید از سرور:", error);
        setCartItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCartFromServer();
  }, [typeof window !== "undefined" && localStorage.getItem("loginToken")]);

  // ذخیره localStorage اگر لاگین نیست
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

  // sync چند تب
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

  // افزودن به سبد خرید
  const addToCart = (exam) => {
    setCartItems((prev) => {
      const idStr = String(exam.id);
      const existing = prev.find((item) => item.id === idStr);

      if (existing) {
        // اگر محصول موجود بود، دقیقاً مقدار quantity جدید رو ست کن
        return prev.map((item) =>
          item.id === idStr ? { ...item, quantity: exam.quantity } : item,
        );
      } else {
        const newExam = {
          ...exam,
          id: idStr,
          quantity: exam.quantity || 1, // ← اینجا مهمه
          handler_id: exam.handler_id || exam.handler || "record",
          handler_data: exam.handler_data || {},
          productToken: exam.token || null,
        };
        return [...prev, newExam];
      }
    });
  };

  const removeFromCart = async (id) => {
    const product = cartItems.find((item) => item.id === id);
    if (!product) {
      console.warn("محصول برای حذف یافت نشد");
      return;
    }

    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );

    const token = localStorage.getItem("loginToken");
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
    } catch (error) {
      console.error("خطا در حذف محصول از سرور:", error);
    }
  };

  // آپدیت تعداد محصول همراه با ارسال به سرور
  const updateQuantity = async (id, quantity) => {
    const product = cartItems.find((item) => item.id === id);
    if (!product) {
      console.warn("محصول یافت نشد در سبد خرید");
      return;
    }

    const token = localStorage.getItem("loginToken");

    if (quantity <= 0) {
      // از استیت حذف کن
      setCartItems((prev) => prev.filter((item) => item.id !== id));

      // اگر توکن بود از سرور هم حذف کن
      if (token && product.productToken) {
        try {
          await axios.delete(`${API_BASE}/pay/cart/${product.productToken}/`, {
            headers: { Authorization: `Bearer ${token}` },
          });
        } catch (error) {
          console.error("خطا در حذف محصول از سرور:", error);
        }
      }
      return; // چون صفر شده، دیگه نیازی به PUT نیست
    }

    // اگر بزرگ‌تر از صفر بود:
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item)),
    );

    if (!token) {
      console.warn("توکن ورود موجود نیست، فقط محلی آپدیت شد.");
      return;
    }

    if (!product.handler_id || !product.productToken) {
      console.warn("handler_id یا توکن محصول موجود نیست", product);
      return;
    }

    try {
      console.log("در حال ارسال به سرور:", {
        handler_id: product.handler_id,
        data: { id: product.handler_data?.id || product.id, count: quantity },
      });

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
    }
  };


  // پاک کردن کل سبد
  const clearCart = () => {
    setCartItems([]);
  };

  // جمع کل قیمت
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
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
