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

  // تابع دریافت سبد خرید از سرور
  const fetchCartFromServer = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) return;

    setLoading(true);
    try {
      const res = await axios.get("https://api.braintest.ir/v1/pay/cart/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.cart?.details) {
       setCartItems(
  res.data.cart.details.map(item => {
    // فرض کن id به صورت "handlerId/anything" است
    const handlerId = item.id.includes('/') ? item.id.split('/')[0] : "record";
    
    return {
      id: item.id,
      title: item.title,
      price: item.price,
      quantity: item.count,
      productToken: item.token || null,
      image: item.image || "",
      handlerId: handlerId, // اینجا مقدار صحیح استخراج شده
    };
  })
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


  const buildCartData = (item) => {
    switch (item.handlerId) {
      case "wallet":
        return {
          handler_id: "wallet",
          data: {
            amount: item.price,
          },
        };
      case "roadmap":
        return {
          handler_id: "roadmap",
          data: {
            id: item.id,
            count: item.quantity,
          },
        };
      case "vip":
        return {
          handler_id: "vip",
          data: {
            id: item.id,
          },
        };
      default:
        return {
          handler_id: item.handlerId || "record",
          data: {
            id: item.id,
            count: item.quantity,
          },
        };
    }
  };

  const refreshCart = async () => {
  const token = localStorage.getItem("loginToken");
  if (!token) {
    // توکن نیست، سبد رو از localStorage می‌خونیم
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

  setLoading(true);
  try {
    const res = await axios.get("https://api.braintest.ir/v1/pay/cart/", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.data?.cart?.details) {
      setCartItems(
        res.data.cart.details.map((item) => {
          // استخراج handlerId از id (قبل از اولین /)
          const handlerId = item.id.includes("/") ? item.id.split("/")[0] : "record";
          return {
            id: String(item.id),
            title: item.title,
            price: item.price,
            quantity: item.count,
            productToken: item.token || null,
            image: item.image || "",
            handlerId: handlerId,
          };
        })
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


  // بارگذاری اولیه سبد خرید
  useEffect(() => {
    refreshCart();
  }, []);

  // event listener برای pageshow وقتی صفحه از کش مرورگر برمی‌گردد
  useEffect(() => {
    const onPageShow = (event) => {
      if (event.persisted) {
        console.log("صفحه از کش مرورگر اومد، سبد خرید را رفرش می‌کنیم");
        refreshCart();
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // ذخیره localStorage هنگام تغییر سبد (فقط وقتی توکن نداریم)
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

  // فانکشن‌های اضافه/حذف/بروزرسانی سبد
  const addToCart = (exam) => {
    if (!exam || !exam.id) {
      console.warn("❌ افزودن به سبد خرید با آیتم نامعتبر:", exam);
      return;
    }
    setCartItems((prev) => {
      const idStr = String(exam.id);
      const exists = prev.some((item) => item.id === idStr);
      if (exists) {
        return prev.map((item) =>
          item.id === idStr ? { ...item, quantity: item.quantity + 1 } : item
        );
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
        refreshCart,
        buildCartData,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
