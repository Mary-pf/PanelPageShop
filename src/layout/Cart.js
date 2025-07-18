import React, { useRef, useState } from "react";
import { BsCart } from "react-icons/bs";
import { useCart } from "@/context/CartContext";  // حتما آدرس درست کانتکستت رو بزار
import { useRouter } from "next/navigation";

const Cart = () => {
  const [dropdownCart, setDropdownCart] = useState(false);
  const [dropdownUser, setDropdownUser] = useState(false);

  const { cartItems } = useCart();  // گرفتن محصولات از کانتکست

  const router = useRouter();

  const toggleDropdownCart = () => {
    setDropdownCart(!dropdownCart);
    setDropdownUser(false);
  };

  const cartRef = useRef(null);

  // جمع تعداد کل آیتم‌ها
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // وقتی روی آیکون کلیک شد، به صفحه سبد خرید می‌ریم و در صورت باز بودن دکمه‌ها رو مدیریت کن
  const handleCartClick = () => {
    router.push("/cart"); // یا آدرس سبد خرید تو
  };

  return (
    <div
      className="cart-icon position-relative"
      style={{ cursor: "pointer" }}
      onClick={handleCartClick}
      ref={cartRef}
      title="رفتن به سبد خرید"
    >
      <BsCart size={20} />
      {totalQuantity > 0 && (
  <span
    className="position-absolute badge rounded-pill"
    style={{
       backgroundColor: "#FF7043",
      fontSize: "0.7rem",
      top: "8px",
      left: "14px",
      transform: "none",
      minWidth: "18px",
      height: "18px",
      lineHeight: "18px",
      padding: "0 5px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    {totalQuantity}
    <span className="visually-hidden">تعداد محصولات در سبد خرید</span>
  </span>
)}


      {/* اگر لازم داری در صورت کلیک روی آیکون، دراپ‌دان باز بشه می‌تونی این کد رو فعال کنی */}
      {/*dropdownCart && (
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
                <button className="btn btn-success btn-sm" onClick={() => router.push("/cart")}>
                  تسویه حساب
                </button>
              </div>
            </>
          )}
        </div>
      )*/}
    </div>
  );
};

export default Cart;
