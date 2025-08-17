"use client";

import React from "react";
import { BsCart } from "react-icons/bs";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

const Cart = () => {
  const { cartItems } = useCart();
  const router = useRouter();

  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="position-relative"
      style={{ cursor: "pointer" }}
      onClick={() => router.push("/cart")}
      title="سبد خرید"
    >
      <BsCart size={22} />
      {totalQuantity > 0 && (
        <span
          className="position-absolute translate-middle badge rounded-pill bg-danger"
          style={{
            fontSize: "0.7rem",
            minWidth: "18px",
            height: "18px",
            top: "20px",
            left:"2px",
          }}
        >
          {totalQuantity}
        </span>
      )}
    </div>
  );
};

export default Cart;
