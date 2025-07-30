'use client';

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";

const Checkout = () => {
  const { cartItems, totalPrice, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState("");

  const handlePayment = () => {
    if (!paymentMethod) {
      alert("لطفاً روش پرداخت را انتخاب کنید.");
      return;
    }
    // اینجا کد پردازش پرداخت بیاد (مثلاً API)
    alert(
      `پرداخت با روش ${paymentMethod} انجام شد.\nمجموع: ${totalPrice.toLocaleString()} تومان`,
    );
    clearCart();
  };

  if (cartItems.length === 0)
    return (
      <div className="p-3" dir="rtl">
        سبد خرید خالی است.
      </div>
    );

  return (
    <div className="container my-4" dir="rtl">
      <h2 className="mb-4">پرداخت</h2>

      <ul className="list-group mb-3">
        {cartItems.map((item) => (
          <li
            key={item.id}
            className="list-group-item d-flex justify-content-between"
          >
            {item.title} × {item.quantity}
            <span>{(item.price * item.quantity).toLocaleString()} تومان</span>
          </li>
        ))}
      </ul>

      <div className="mb-3">
        <label className="form-label fw-bold">روش پرداخت:</label>
        <select
          className="form-select"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option value="">انتخاب کنید</option>
          <option value="wallet">کیف پول</option>
          <option value="key">وارد کردن کلید</option>
          <option value="vip">اشتراک VIP</option>
        </select>
      </div>

      <button className="btn btn-primary" onClick={handlePayment}>
        پرداخت نهایی
      </button>
    </div>
  );
};

export default Checkout;
