import React from "react";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

const CartSummary = () => {
  const { cartItems, totalPrice } = useCart();

  if (cartItems.length === 0)
    return <div className="p-3">سبد خرید خالی است.</div>;

  return (
    <div className="p-3" dir="rtl">
      <h5>سبد خرید</h5>
      <ul className="list-group mb-3">
        {cartItems.map((item) => (
          <li
            key={item.id}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            {item.title} × {item.quantity}
            <span>{(item.price * item.quantity).toLocaleString()} تومان</span>
          </li>
        ))}
      </ul>
      <div className="d-flex justify-content-between fw-bold mb-3">
        <span>مجموع:</span>
        <span>{totalPrice.toLocaleString()} تومان</span>
      </div>
      <Link to="/checkout" className="btn btn-success w-100">
        ادامه به پرداخت
      </Link>
    </div>
  );
};

export default CartSummary;
