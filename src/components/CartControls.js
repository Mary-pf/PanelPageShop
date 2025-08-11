import React, { useEffect, useState } from "react";
import { FaPlus, FaMinus, FaShoppingCart } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

export default function CartControls({ item }) {
  const { cartItems, updateQuantity, addToCart, removeFromCart } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const existing = cartItems.find((i) => i.id === item.id);
    setQuantity(existing ? existing.quantity : 0);
    setEditing(existing && existing.quantity > 0);
  }, [cartItems, item.id]);

  const increment = () => {
    const newQuantity = quantity + 1;
    setQuantity(newQuantity);
    updateQuantity(item.id, newQuantity);
  };

  const decrement = () => {
    const newQuantity = Math.max(0, quantity - 1);
    setQuantity(newQuantity);
    if (newQuantity === 0) {
      removeFromCart(item.id);
      setEditing(false);
    } else {
      updateQuantity(item.id, newQuantity);
    }
  };

  const handleChange = (e) => {
    let val = parseInt(e.target.value.replace(/\D/g, ""), 10);
    if (isNaN(val)) val = 0;
    setQuantity(val);

    if (val === 0) {
      removeFromCart(item.id);
      setEditing(false);
    } else {
      updateQuantity(item.id, val);
      setEditing(true);
    }
  };

  const handleAdd = () => {
    addToCart(item);
    setEditing(true);
  };

  const goToCart = () => {
    router.push("/cart");
  };

  return (
    <div className="d-flex align-items-center gap-2 justify-content-end w-100">
      {!editing ? (
        <button onClick={handleAdd} className="btn btn-sm btn-outline-success">
          افزودن
        </button>
      ) : (
        <div className="d-flex align-items-center gap-1">
          <button onClick={decrement} className="btn btn-sm btn-outline-secondary">
            <FaMinus />
          </button>
          <input
            type="text"
            value={quantity}
            onChange={handleChange}
            className="form-control form-control-sm text-center"
            style={{ width: "50px" }}
          />
          <button onClick={increment} className="btn btn-sm btn-outline-secondary">
            <FaPlus />
          </button>
        </div>
      )}
      <button
        onClick={goToCart}
        className="btn btn-primary mb-2"
        title="رفتن به سبد خرید"
      >
        <FaShoppingCart size={18} />
      </button>
    </div>
  );
}
