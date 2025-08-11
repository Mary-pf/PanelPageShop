"use client";

import React, { useRef, useState, useEffect } from "react";
import { BsCart } from "react-icons/bs";
import { FaTrashAlt } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

const Cart = () => {
  const [dropdownCart, setDropdownCart] = useState(false);
  const { cartItems, removeFromCart } = useCart();
  const cartRef = useRef(null);
  const router = useRouter();

  const toggleDropdownCart = () => setDropdownCart((prev) => !prev);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (cartRef.current && !cartRef.current.contains(event.target)) {
        setDropdownCart(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="position-relative" ref={cartRef}>
      <div
        className="position-relative"
        style={{ cursor: "pointer" }}
        onClick={toggleDropdownCart}
        title="سبد خرید"
      >
        <BsCart size={22} />
        {totalQuantity > 0 && (
          <span
            className="position-absolute start-100 translate-middle badge rounded-pill bg-danger"
            style={{ fontSize: "0.7rem", minWidth: "18px", height: "18px", top: "20px" }}
          >
            {totalQuantity}
          </span>
        )}
      </div>

      {dropdownCart && (
        <div
          className="shadow-lg p-3 bg-white rounded-3 position-absolute"
          style={{
            top: "50px",
            left: 0,
            minWidth: "320px",
            maxHeight: "420px",
            overflowY: "auto",
            zIndex: 1000,
            border: "1px solid #eee",
          }}
        >
          {cartItems.length === 0 ? (
            <>
            {/* <p className="text-muted text-center m-0">سبد خرید شما خالی است</p> */}
             <div className="mt-3 px-1">
                <button
                  className="btn btn-primary btn-sm w-100 rounded-pill"
                  onClick={() => router.push("/cart")}
                  >
                  مشاهده سبد خرید
                </button>
              </div>
                  </>
          ) : (
            <>
              <ul className="list-group list-group-flush">
                {cartItems.map((item, index) => (
                  <React.Fragment key={item.id}>
                    <li
                      className="list-group-item border-0 d-flex align-items-center justify-content-between py-2 px-1"
                    >
                      <div className="d-flex align-items-center flex-grow-1">
                        <div className="me-2">
                          <div className="fw-semibold" style={{ fontSize: "14px" }}>
                            {item.title}
                          </div>
                          <div
                            className="text-muted"
                            style={{ fontSize: "13px" }}
                          >
                            {item.quantity} × {item.price.toLocaleString()} تومان
                          </div>
                        </div>
                      </div>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        title="حذف"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <FaTrashAlt size={14} />
                      </button>
                    </li>
                    {index < cartItems.length - 1 && (
                      <hr className="my-1 text-muted" />
                    )}
                  </React.Fragment>
                ))}
              </ul>

              <div className="mt-3 px-1">
                <button
                  className="btn btn-primary btn-sm w-100 rounded-pill"
                  onClick={() => router.push("/cart")}
                >
                  مشاهده سبد خرید
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Cart;
