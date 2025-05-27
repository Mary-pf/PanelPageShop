import React, { useRef, useState } from "react";
import { BsCart } from "react-icons/bs";

const Cart = () => {
  const [dropdownCart, setDropdownCart] = useState(false);
  const [dropdownUser, setDropdownUser] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  const toggleDropdownCart = () => {
    setDropdownCart(!dropdownCart);
    setDropdownUser(false);
    // حذف یا تعریف setDropdownNotif در صورت نیاز
  };

  const cartRef = useRef(null);

  return (
    <div
      className="cart-icon position-relative"
      style={{ cursor: "pointer" }}
      onClick={toggleDropdownCart}
      ref={cartRef}
    >
      <BsCart size={20} />
      {dropdownCart && (
        <div
          className="dropdown-box bg-white shadow rounded p-2 position-absolute"
          style={{
            top: "50px",
            left: 0,
            minWidth: "220px",
            zIndex: 1000,
          }}
        >
          {cartItems.length === 0 ? (
            <p className="text-muted px-2">سبد خرید شما خالی است.</p>
          ) : (
            <>
              <ul className="list-group list-group-flush">
                {cartItems.map((item, index) => (
                  <li
                    key={index}
                    className="list-group-item d-flex justify-content-between align-items-center px-2"
                  >
                    <span>{item.name}</span>
                    <span className="badge bg-primary rounded-pill">
                      {item.quantity}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 d-grid px-2">
                <button className="btn btn-success btn-sm">تسویه حساب</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Cart;
