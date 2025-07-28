"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useCart } from "@/context/CartContext";

import axios from "axios"; // ✅ استفاده مستقیم از axios
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";


const vipOptions = [
  { id: "vip1", label: "بسته یشمی", day: 180, price: 1000000 },
  { id: "vip3", label: "بسته نقره‌ای", day: 365, price: 1800000 },
  { id: "vip6", label: "بسته خاکی", day: 90, price: 500000 },
];

const CartPage = () => {
const { cartItems, addToCart, removeFromCart, updateQuantity, clearCart } = useCart();


  const [serverCartItems, setServerCartItems] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [discountCode, setDiscountCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [useWallet, setUseWallet] = useState(false);
  const [vipEnabled, setVipEnabled] = useState(false);
  const [selectedVip, setSelectedVip] = useState(null);
  const [activationKeyEnabled, setActivationKeyEnabled] = useState(false);
  const [activationKey, setActivationKey] = useState("");
  const [userActivationKeyCount] = useState(3);

  const { showLoader, hideLoader } = useLoading();
  const router = useRouter();

  // جمع قیمت آیتم‌ها
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const vipPrice = vipEnabled && selectedVip ? selectedVip.price : 0;
  const totalBeforeDiscount = totalPrice + vipPrice;

  // گرفتن موجودی کیف پول از API
  useEffect(() => {
    const fetchWalletBalance = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;

      try {
      //   // showLoader("در حال دریافت موجودی کیف پول...");
        const res = await axios.get("https://api.braintest.ir/v1/pay/cart/", {
          headers: { Authorization: `Bearer ${token}` },
        });

           if (res.data?.cart?.details) {
          // داده‌های سرور شامل توکن‌ها و تعداد هستند
          
      setServerCartItems(res.data.cart.details.map(item => ({
  id: item.id,  
  title: item.title,
  price: item.price,
  quantity: item.count,
  productToken: item.token,
  image: item.image || "",
})));

        } else {
          setCartItems([]);
        }
      
      } catch (error) {
        console.error("خطا در دریافت موجودی کیف پول:", error);
      } finally {
        hideLoader();
      }
    };

    fetchWalletBalance();
  }, [showLoader, hideLoader]);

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

 
  const handleClearProducts = async () => {
  const token = localStorage.getItem("loginToken");
  if (!token) {
    alert("لطفاً ابتدا وارد شوید.");
    return;
  }

  try {
    showLoader("در حال حذف محصولات از سبد…");
    // اگر API مسیر DELETE دارد:
    await axios.delete("https://api.braintest.ir/v1/pay/cart/", {
      headers: { Authorization: `Bearer ${token}` },
    });
    // یا اگر باید با PATCH خالی‌اش کنی:
    // await axios.patch("https://api.braintest.ir/v1/pay/cart/", { items: [] }, { headers: { Authorization: `Bearer ${token}` } });

    // خالی کردن در context
    clearCart();
    alert("سبد خرید خالی شد.");
  } catch (error) {
    console.error("خطا در حذف محصولات:", error);
    alert("نمیتوان محصولات را حذف کرد: " + (error.response?.data?.message || error.message));
  } finally {
    hideLoader();
  }
};


const updateCartOnServer = async (id, count) => {
  const token = localStorage.getItem("loginToken");
  if (!token) return;

  try {
    await axios.patch(
      "https://api.braintest.ir/v1/pay/cart/",
      {
        items: [
          {
            handler_id: "wallet", // یا "record"، اگر فقط یکی از این‌هاست
            data: {
              id: id, // بدون split
              count: count,
            },
          },
        ],
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  } catch (error) {
    console.error("❌ خطا در آپدیت تعداد محصول در سرور:", error);
  }
};



  const handleIncrease = (id) => {
  const item = cartItems.find((i) => i.id === id);
  if (item) {
    const newCount = item.quantity + 1;
    addToCart(item); // بروزرسانی در Context
updateCartOnServer(item.id, newCount, item.handler_id);
  }
};


  const handleDecrease = (id) => {
  const item = cartItems.find((i) => i.id === id);
  if (item && item.quantity > 1) {
    const newCount = item.quantity - 1;
    removeFromCart(id); // کاهش در Context
    updateCartOnServer(item.id, newCount); // بروزرسانی روی سرور
  }
};


  const handleRemove = (id) => {
  updateQuantity(id, 0); // حذف از Context
  updateCartOnServer(id, 0); // حذف از سرور
};


  const finalTotal = Math.max(totalBeforeDiscount - discountAmount, 0);
  const walletUsed = useWallet ? Math.min(walletBalance, finalTotal) : 0;
  const payableAmount = finalTotal - walletUsed;

  // تابع پرداخت نهایی
  const handleCheckout = async () => {
  const token = localStorage.getItem("loginToken");
  if (!token) {
    alert("لطفاً وارد حساب کاربری خود شوید.");
    return router.push("/");
  }

  if (cartItems.length === 0) {
    alert("سبد خرید خالی است.");
    return;
  }

  try {
    showLoader("در حال آماده‌سازی سفارش...");

    // 1) PATCH سبد برای آماده‌سازی و دریافت کد
    const patchPayload = {
      items: cartItems.map(item => ({
        handler_id: item.id.split("/")[0],      // record یا wallet
        data: {
          id: item.id.split("/")[1],            // YEMSQ یا 11111
          count: item.quantity,
        }
      }))
    };
    const patchRes = await axios.patch(
      "https://api.braintest.ir/v1/pay/cart/",
      patchPayload,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // فرض می‌کنیم سرور در patchRes.data.code اون «کد مرحله بعد» رو می‌فرسته
    console.log("📦 پاسخ سرور از PATCH /v1/pay/cart/:", patchRes.data);

    const nextStepCode = patchRes.data.code;
    if (!nextStepCode) {
      throw new Error("سرور کد مرحله بعد را ارسال نکرد.");
    }

    // 2) با کد دریافتی به endpoint چک‌اوت POST بزن
    const orderPayload = {
      code: nextStepCode,
      vip: vipEnabled && selectedVip ? selectedVip.id : null,
      activationKey: activationKeyEnabled ? activationKey : null,
      discountCode: discountCode.trim(),
      useWallet: useWallet,
    };
    const res = await axios.post(
      "https://api.braintest.ir/v1/pay/cart/",
      orderPayload,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    hideLoader();

    if (res.data.success) {
      // مرحله بعد: ریدایرکت به آدرس با آن کد یا صفحه‌ی موفقیت
      router.push(`/wallet?code=${nextStepCode}`);
    } else {
      alert("پرداخت ناموفق بود: " + (res.data.message || ""));
    }

  } catch (error) {
    hideLoader();
    console.error("خطا در پرداخت:", error);
    alert("خطا در پرداخت: " + (error.response?.data?.message || error.message));
  }
};


  return (
    <DashboardLayout>

    <div
    className="rounded-3"
      style={{
        fontFamily: "'Vazir',  -serif",
        background:
        "linear-gradient(90deg, #2c3e50 0%, #425a72 48%, #84a98c)",
      }}
      >
      <div className="container py-5" dir="rtl">
        <h2 className="mb-4 text-light fw-bold text-center">سبد خرید</h2>

        <div className="row g-4">
          <div className="col-lg-8">
            {cartItems.length === 0 && (
              <div className="alert alert-info rounded-3">سبد خرید شما خالی است.</div>
            )}

            {cartItems.map((item) => (
              <div
                className="card mb-3 border-0 rounded-4 text-light"
                key={item.id}
                style={{
                  background: "rgba(255,255,255,0.15)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  boxShadow: "inset -4px 2px 55px -7px rgba(234,234,240,1)",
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
                        قیمت واحد:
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
                          style={{ minWidth: 32, textAlign: "center" }}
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
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.2)",
                boxShadow: "inset -4px 2px 55px -7px rgba(234,234,240,1)",
              }}
            >
              <h5 className="mb-4 fw-bold text-col text-light border-bottom pb-2">
                مجموع هزینه سفارش
              </h5>

              <ul className="list-group mb-3" style={{ fontSize: 14 }}>
                {cartItems.map((item) => (
                  <li
                  key={item.id}
                  className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <span className="text-light">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="fw-bold text-light">
                      {(item.price * item.quantity).toLocaleString()} تومان
                    </span>
                  </li>
                ))}

                {vipEnabled && selectedVip && (
                  <li
                  key={selectedVip.id}
                  className="list-group-item d-flex justify-content-between align-items-center text-col fw-semibold"
                  >
                    <span>{selectedVip.label}</span>
                    <span>{selectedVip.day.toLocaleString()} روز</span>
                  </li>
                )}
                {activationKeyEnabled && activationKey.trim() && (
                  <li
                  key="activation-key"
                  className="list-group-item d-flex justify-content-between align-items-center text-col fw-bold"
                  >
                    <span>کلید فعال‌سازی</span>
                    <span>{activationKey}</span>
                  </li>
                )}
                {discountAmount > 0 && (
                  <li
                  key="discount"
                  className="list-group-item d-flex justify-content-between align-items-center text-success fw-semibold"
                  >
                    <span>تخفیف</span>
                    <span>-{discountAmount.toLocaleString()} تومان</span>
                  </li>
                )}
                {useWallet && walletUsed > 0 && (
                  <li
                  key="wallet"
                  className="list-group-item d-flex justify-content-between align-items-center text-info fw-semibold"
                  >
                    <span>پرداخت از کیف پول</span>
                    <span>-{walletUsed.toLocaleString()} تومان</span>
                  </li>
                )}
              </ul>

              {/* تنظیمات اشتراک و کلید */}
              {/* <div className="mb-4">
                <div className="form-check mb-2">
                  <input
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
                    className="form-check-label fw-bold text-light"
                    htmlFor="vipEnable"
                    >
                    انتخاب اشتراک VIP
                  </label>
                </div>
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
                      <Link href="/vip" className="btn btn-success w-100">
                        افزایش اشتراک
                      </Link>
                    </div>
                  </div>
                )}

                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="activationKeyEnable"
                    checked={activationKeyEnabled}
                    onChange={() => setActivationKeyEnabled(!activationKeyEnabled)}
                    />
                  <label
                    className="form-check-label fw-bold text-light"
                    htmlFor="activationKeyEnable"
                    >
                    استفاده از کلید
                  </label>
                </div>
                {activationKeyEnabled && (
                  <>
                    <div
                      className="mb-3 d-flex justify-content-between align-items-center text-light"
                      style={{ fontSize: 12 }}
                      >
                      <span>کلیدهای موجود: </span>
                      <span>{userActivationKeyCount}</span>
                    </div>
                    <Link href="/key" className="btn btn-success w-100">
                      خرید کلید
                    </Link>
                  </>
                )}
              </div> */}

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
                  className="btn btn-success"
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
                  مبلغ قابل برداشت از کیف پول({walletBalance.toLocaleString()} تومان)
                </label>
              </div>

              {/* مجموع نهایی */}
              <h5 className="text-center fw-bold">
                مبلغ قابل پرداخت:{" "}
                <span className="text-danger">{payableAmount.toLocaleString()}</span>{" "}
                تومان
              </h5>

              <button
                className="btn btn-primary w-100 rounded-pill mt-3"
                onClick={handleCheckout}
                disabled={cartItems.length === 0 || payableAmount <= 0}
                >
                پرداخت نهایی
              </button>

              <div className="d-grid gap-2 mb-3">
  <button
    className="btn btn-outline-danger"
    type="button"
    onClick={handleClearProducts}
    disabled={cartItems.length === 0}
  >
    حذف همهٔ محصولات
  </button>
  <button
    className="btn btn-primary"
    onClick={handleCheckout}
    disabled={cartItems.length === 0 || payableAmount <= 0}
  >
    پرداخت نهایی
  </button>
</div>

            </div>
          </div>
        </div>
      </div>
    </div>
                </DashboardLayout>
  );
};

export default CartPage;