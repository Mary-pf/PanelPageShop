"use client";

import React from "react";
import { FaPlus, FaMinus, FaShoppingCart } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";

const CartControls = ({ item }) => {
  const { cartItems, addToCart, removeFromCart, updateQuantity, sendCartToServer } = useCart();
  const { showLoader } = useLoading();
  const router = useRouter();

  const quantity = cartItems.find((i) => i.id === item.id)?.quantity || 0;

  const handleAddClick = () => addToCart(item);
  const handleRemoveClick = () => removeFromCart(item.id);
  const handleChange = (e) => {
    const val = e.target.value.replace(/\D/g, "");
    updateQuantity(item.id, val === "" ? 0 : Number(val));
  };

  
  const handleCheckout = async () => {
    const success = await sendCartToServer();
    showLoader("در حال بارگذاری...");
    router.push("/cart");
  };

  return (
    <div className="d-flex align-items-center gap-2 mt-2 justify-content-end">
      <button
   onClick={handleCheckout}
        className="btn btn-outline-light d-flex align-items-center justify-content-center"
        style={{
          padding: '0.5rem',
          borderRadius: '0.5rem',
          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        <FaShoppingCart size={20} style={{color: "brown"}} />
      </button>
      {quantity > 0 && (
        <>
          <button
            className="btn btn-sm btn-danger"
            onClick={handleRemoveClick}
          >
            <FaMinus />
          </button>
          <input
            type="text"
            value={quantity}
            onChange={handleChange}
            className="form-control text-center"
            style={{ width: '3rem' }}
          />
        </>
      )}
      <button
        className="btn btn-sm btn-success"
        onClick={handleAddClick}
      >
        <FaPlus />
      </button>
    </div>
  );
};

export default CartControls;