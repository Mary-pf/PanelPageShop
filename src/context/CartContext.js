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
    const fetchCartFromServer = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        // اگر لاگین نیست، سبد رو از localStorage بارگذاری کن (مثل قبل)
        if (typeof window !== "undefined") {
          try {
            const stored = localStorage.getItem("cart");
            setCartItems(stored ? JSON.parse(stored) : []);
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
          // داده‌های سرور شامل توکن‌ها و تعداد هستند
          setCartItems(res.data.cart.details.map(item => ({
            id: item.title,
            title: item.title,
            price: item.price,
            quantity: item.count,
            token: item.token,
            image: item.image || "", // اگر تصویری هست
          })));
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

  // ذخیره خودکار در localStorage هر بار cartItems تغییر می‌کند (فقط برای حالت لاگین نشده)
  useEffect(() => {
    const token = localStorage.getItem("loginToken");
    if (!token) {
      try {
        localStorage.setItem("cart", JSON.stringify(cartItems));
      } catch (e) {
        console.error("خطا در ذخیره‌سازی cart به localStorage:", e);
      }
    }
  }, [cartItems]);

  // تابع کمکی برای آپدیت سبد خرید روی سرور
  const updateCartOnServer = async (items) => {
    const token = localStorage.getItem("loginToken");
    if (!token) return; // اگر لاگین نیست، کاری نکن

    try {
      // ارسال درخواست PUT به ازای هر آیتم برای بروز رسانی
      await Promise.all(
        items.map((item) => {
          // جداسازی handler_id و recordId از id
          const idStr = String(item.title);
          const [handler_id, recordId] = idStr.includes("/")
            ? idStr.split("/")
            : ["record", idStr];

          const payload = {
            handler_id,
            data: {
              id: recordId,
              count: item.quantity,
            },
          };

          return axios.put(
            `https://api.braintest.ir/v1/pay/cart/${item.token}`,
            payload,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
        })
      );
    } catch (error) {
      console.error("خطا در بروزرسانی سبد خرید روی سرور:", error);
    }
  };

  // افزودن به سبد خرید
  const addToCart = (exam) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === exam.id);
      let newCart;
      if (existing) {
        newCart = prev.map((item) =>
          item.id === exam.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newCart = [...prev, { ...exam, quantity: 1 }];
      }

      updateCartOnServer(newCart);
      return newCart;
    });
  };

  // حذف یا کاهش تعداد
  const removeFromCart = (id) => {
    setCartItems((prev) => {
      const newCart = prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0);

      updateCartOnServer(newCart);
      return newCart;
    });
  };

  // به‌روزرسانی دقیق تعداد
  const updateQuantity = (id, quantity) => {
    setCartItems((prev) => {
      let newCart;
      if (quantity <= 0) {
        newCart = prev.filter((item) => item.id !== id);
      } else {
        newCart = prev.map((item) =>
          item.id === id ? { ...item, quantity } : item
        );
      }

      updateCartOnServer(newCart);
      return newCart;
    });
  };

  // پاک کردن کل سبد
  const clearCart = () => {
    setCartItems([]);
    // برای پاک کردن روی سرور، اگر API داره، اینجا هم میتونی صدا بزنی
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
