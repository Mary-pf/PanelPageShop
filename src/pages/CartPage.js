import Link from "next/link";
import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const CartPage = () => {
  const initialItems = [
    {
      id: 1,
      title: "محصول نمونه ۱",
      price: 500000,
      quantity: 2,
      image: "/placeholder.jpg",
    },
    {
      id: 2,
      title: "محصول نمونه ۲",
      price: 250000,
      quantity: 1,
      image: "/placeholder.jpg",
    },
  ];

  const vipOptions = [
    { id: "vip1", label: "بسته یشمی", day: 180 },
    { id: "vip3", label: "بسته نقره‌ای", day: 365 },
    { id: "vip6", label: "بسته خاکی", day: 90 },
  ];

  const walletBalance = 300000;

  
  const [cartItems, setCartItems] = useState(initialItems);
  const [discountCode, setDiscountCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [useWallet, setUseWallet] = useState(false);
  
  const [vipEnabled, setVipEnabled] = useState(false);
  const [selectedVip, setSelectedVip] = useState(null);
  
  const [activationKeyEnabled, setActivationKeyEnabled] = useState(false);
  const [activationKey, setActivationKey] = useState("");
  const [userActivationKeyCount, setUserActivationKeyCount] = useState(3); // به‌طور نمونه

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const vipPrice = vipEnabled && selectedVip ? selectedVip.price : 0;

  const totalBeforeDiscount = totalPrice + vipPrice;

  const handleApplyDiscount = () => {
    if (discountCode.trim().toUpperCase() === "OFF10") {
      const discount = totalBeforeDiscount * 0.1;
      setDiscountAmount(discount);
      alert("کد تخفیف با موفقیت اعمال شد.");
    } else {
      setDiscountAmount(0);
      alert("کد تخفیف نامعتبر است.");
    }
  };

  const handleIncrease = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  const handleDecrease = (id) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id && item.quantity > 1
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemove = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const finalTotal = Math.max(totalBeforeDiscount - discountAmount, 0);
  const walletUsed = useWallet ? Math.min(walletBalance, finalTotal) : 0;
  const payableAmount = finalTotal - walletUsed;

  return (
    <div 
          style={{ fontFamily: "'Vazir',  -serif", background:"linear-gradient(90deg, #2c3e50 0%, #425a72 48%, #84a98c)" }}> 

      
    <div
      className="container py-5"
      dir="rtl"
    >
      <h2 className="mb-4 text-light fw-bold bg-col text-center">سبد خرید</h2>

      <div className="row g-4">
        <div className="col-lg-8">
          {cartItems.length === 0 && (
            <div className="alert alert-info rounded-3">
              سبد خرید شما خالی است.
            </div>
          )}

          {cartItems.map((item) => (
            <div
  className="card mb-3 border-0 rounded-4 text-light"
  key={item.id}
style={{
    background: "rgba(255, 255, 255, 0.15)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    boxShadow: "inset -4px 2px 55px -7px rgba(234, 234, 240, 1)",
  }}
>

              <div className="row g-0 align-items-center">
                <div className="col-md-3 p-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="img-fluid rounded-3"
                    style={{ maxHeight: 120, objectFit: "contain" }}
                  />
                </div>
                <div className="col-md-6">
                  <div className="card-body text-light">
                    <h5 className="card-title fw-bold">{item.title}</h5>
                    <p className="card-text small">
                      قیمت واحد:{" "}
                      <span className="fw-semibold">
                        {item.price.toLocaleString()} تومان
                      </span>
                    </p>
                    <div className="d-flex align-items-center gap-3">
                      <button
                        className="btn btn-outline-light btn-sm rounded-circle"
                        onClick={() => handleDecrease(item.id)}
                        disabled={item.quantity <= 1}
                        aria-label={`کاهش تعداد ${item.title}`}
                      >
                        −
                      </button>
                      <span
                        className="border rounded-2 px-3 py-1 text-light"
                        style={{ minWidth: 32, textAlign: "center"}}
                      >
                        {item.quantity}
                      </span>
                      <button
                        className="btn btn-outline-light btn-sm rounded-circle"
                        onClick={() => handleIncrease(item.id)}
                        aria-label={`افزایش تعداد ${item.title}`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-md-3 text-start ps-4 pb-4">
                  <p className="mt-3 fw-semibold fs-6 text-light">
                    {(item.price * item.quantity).toLocaleString()} تومان
                  </p>
                  <button
                    className="btn btn-outline-danger text-start btn-sm rounded-pill"
                    onClick={() => handleRemove(item.id)}
                    aria-label={`حذف ${item.title} از سبد`}
                  >
                    حذف
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="col-lg-4">
<div
  className="card p-4 rounded-4 border-0 text-light"
  style={{
    background: "rgba(255, 255, 255, 0.15)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    boxShadow: "inset -4px 2px 55px -7px rgba(234, 234, 240, 1)",
  }}
>

            <h5 className="mb-4 fw-bold text-col border-bottom pb-2">
              مجموع هزینه سفارش
            </h5>

            <ul className="list-group mb-3" style={{ fontSize: 14 }}>
              {cartItems.map((item) => (
                <li
  key={item.id}
  className="list-group-item d-flex justify-content-between align-items-center"
>

                  <span>
                    {item.title} × {item.quantity}
                  </span>
                  <span className="fw-bold text-secondary">
                    {(item.price * item.quantity).toLocaleString()} تومان
                  </span>
                </li>
              ))}

              {/* اگر اشتراک فعال است و انتخاب شده */}
              {vipEnabled && selectedVip && (
                <li className="list-group-item d-flex justify-content-between align-items-center text-col fw-semibold">
                  <span>{selectedVip.label}</span>
                  <span>{selectedVip.day.toLocaleString()} روز</span>
                </li>
              )}

              {/* اگر کلید فعالسازی فعال است و مقدار دارد */}
              {activationKeyEnabled && activationKey.trim() !== "" && (
                <li className="list-group-item d-flex justify-content-between align-items-center text-col fw-bold">
                  <span>کلید فعال‌سازی</span>
                  <span>{activationKey}</span>
                </li>
              )}

              <li className="list-group-item d-flex justify-content-between align-items-center text-muted small">
                <span>هزینه ارسال</span>
                <span>۰ تومان</span>
              </li>

              {discountAmount > 0 && (
                <li className="list-group-item d-flex justify-content-between align-items-center text-success fw-semibold">
                  <span>تخفیف</span>
                  <span>-{discountAmount.toLocaleString()} تومان</span>
                </li>
              )}

              {useWallet && walletUsed > 0 && (
                <li className="list-group-item d-flex justify-content-between align-items-center text-info fw-semibold">
                  <span>پرداخت از کیف پول</span>
                  <span>-{walletUsed.toLocaleString()} تومان</span>
                </li>
              )}
            </ul>

            {/* تنظیمات اشتراک و کلید*/}
            <div className="mb-4">
              {/* فعال سازی اشتراک */}
              <div className="form-check mb-2">
                <input
                style={{
    background: "rgba(255, 255, 255, 0.15)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    boxShadow: "inset -4px 60px 55px 18px rgba(234, 234, 240, 1)",
  }}
                  className="form-check-input"
                  type="checkbox"
                  id="vipEnable"
                  checked={vipEnabled}
                  onChange={() => {
                    setVipEnabled(!vipEnabled);
                    if (vipEnabled) setSelectedVip(null);
                  }}
                />
                <label
                  className="form-check-label fw-bold text-col"
                  htmlFor="vipEnable"
                >
                  انتخاب اشتراک VIP
                </label>
              </div>

              {/* اگر فعال شد، گزینه‌ها نشون داده بشن */}
              {vipEnabled && (
                <div className="mb-3">
                  {vipOptions.map((vip) => (
                    <div className="form-check" key={vip.id}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name="vipOption"
                        id={vip.id}
                        checked={selectedVip?.id === vip.id}
                        onChange={() => setSelectedVip(vip)}
                      />
                      <label className="form-check-label" htmlFor={vip.id}>
                        {vip.label} - {vip.day.toLocaleString()} روز
                      </label>
                    </div>
                  ))}

                  <div className="mt-3">
                    <Link href="/vip" className="btn btn-outline-success w-100">
                      افزایش اشتراک
                    </Link>
                  </div>
                </div>
              )}

              {/* کلید */}
              <div className="form-check mb-2">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="activationKeyEnable"
                  checked={activationKeyEnabled}
                  onChange={() =>
                    setActivationKeyEnabled(!activationKeyEnabled)
                  }
                />
                <label
                  className="form-check-label fw-bold text-col"
                  htmlFor="activationKeyEnable"
                >
                  استفاده از کلید
                </label>
              </div>

              {activationKeyEnabled && (
                <>
                  <div className="mb-3 d-flex justify-content-between align-items-center text-muted" style={{fontSize: "14px"}}>
                    <span>کلیدهای موجود: </span>
                    <span className="">{userActivationKeyCount}</span>
                  </div>
                  <Link href="/key" className="btn btn-outline-success w-100">
                    خرید کلید
                  </Link>
                </>
              )}
            </div>

            {/* کد تخفیف */}
            <div className="input-group mb-3" dir="ltr">
              <input
                type="text"
                className="form-control text-end"
                placeholder="کد تخفیف"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
              />
              <button
                className="btn btn-outline-success"
                type="button"
                onClick={handleApplyDiscount}
              >
                اعمال
              </button>
            </div>

            {/* پرداخت از کیف پول */}
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="useWallet"
                checked={useWallet}
                onChange={() => setUseWallet(!useWallet)}
                disabled={walletBalance <= 0}
              />
              <label className="form-check-label" htmlFor="useWallet">
                پرداخت از کیف پول ({walletBalance.toLocaleString()} تومان)
              </label>
            </div>

            {/* مجموع نهایی */}
            <h5 className="text-center fw-bold">
              مبلغ قابل پرداخت:{" "}
              <span className="text-danger">
                {payableAmount.toLocaleString()}
              </span>{" "}
              تومان
            </h5>

            <Link
              href="/checkout"
              className="btn btn-primary w-100 rounded-pill mt-3"
              aria-label="ادامه فرایند خرید و پرداخت"
            >
              پرداخت نهایی
            </Link>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default CartPage;
