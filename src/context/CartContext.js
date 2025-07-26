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

export const CartProvider = ({ children, token }) => {
  // بارگذاری اولیه از localStorage
  const [cartItems, setCartItems] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("cart");
        return stored ? JSON.parse(stored) : [];
      } catch (e) {
        console.error("خطا در بارگذاری cart از localStorage:", e);
        return [];
      }
    }
    return [];
  });

  const toPayload = (item) => ({
    handler_id: "record",
    data: {
      id: item.id,
      count: item.quantity,
    },
  });

  const postItemToServer = async (item) => {
    try {
      const token = localStorage.getItem("loginToken")
      const payload = toPayload(item);
      console.log("ارسال به سرور:", payload);
      const response = await axios.post(
        "https://api.braintest.ir/v1/pay/cart/",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("خطا در ارسال آیتم به سرور:", error);
      throw error;
    }
  };

  const fetchCartFromServer = async (localCartItems) => {
  try {
    const token = localStorage.getItem("loginToken");
    const response = await axios.get("https://api.braintest.ir/v1/pay/cart/", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const localIds = new Set(localCartItems.map((item) => item.id));

    const filteredDetails = response.data.cart.details.filter((d) =>
      localIds.has(d.id.replace("record/", ""))
    );

    return { ...response.data, cart: { details: filteredDetails } };
  } catch (error) {
    console.error("خطا در دریافت اطلاعات سبد خرید:", error);
    throw error;
  }
};

  // ذخیره خودکار در localStorage هر بار cartItems تغییر می‌کند
  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cartItems));
    } catch (e) {
      console.error("خطا در ذخیره‌سازی cart به localStorage:", e);
    }
  }, [cartItems]);

  // تابع کمک برای هماهنگ سازی با سرور و به‌روزرسانی state
  const syncWithServer = async (item, localCartItems) => {
  try {
    await postItemToServer(item);
    const newCart = await fetchCartFromServer(localCartItems);
    setCartItems(
      newCart.cart.details.map((d) => ({
        id: d.id.replace("record/", ""),
        quantity: d.count,
        title: d.title,
        price: d.price,
      }))
    );
  } catch (e) {
    console.error("خطا در هماهنگ‌سازی با سرور:", e);
  }
};


  const addToCart = (exam) => {
  setCartItems((prev) => {
    const existing = prev.find((item) => item.id === exam.id);
    let updatedCart;
    if (existing) {
      updatedCart = prev.map((item) =>
        item.id === exam.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      updatedCart = [...prev, { ...exam, quantity: 1 }];
    }

    // به جای syncWithServer(item) اینجا updatedCart را پاس بده
    syncWithServer(updatedCart.find((item) => item.id === exam.id), updatedCart);

    return updatedCart;
  });
};


  const removeFromCart = (id) => {
    setCartItems((prev) => {
      const updatedCart = prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0);

      const item = updatedCart.find((item) => item.id === id);
      if (item) syncWithServer(item);
      else
        // اگر آیتم حذف شده، باید به سرور هم اطلاع بدیم با مقدار 0
        syncWithServer({ id, quantity: 0 });

      return updatedCart;
    });
  };

  const updateQuantity = (id, quantity) => {
    setCartItems((prev) => {
      let updatedCart;
      if (quantity <= 0) {
        updatedCart = prev.filter((item) => item.id !== id);
      } else {
        updatedCart = prev.map((item) =>
          item.id === id ? { ...item, quantity } : item
        );
      }

      const item = updatedCart.find((item) => item.id === id);
      if (item) syncWithServer(item);
      else syncWithServer({ id, quantity: 0 });

      return updatedCart;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    // می‌تونی اگر لازم بود اینجا هم درخواست پاک کردن بفرستی
  };

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + (item.price || 0) * item.quantity,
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
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
