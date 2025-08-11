"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useCart } from "@/context/CartContext";
import Swal from "sweetalert2";

import axios from "axios";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const CartPage = () => {
  const { cartItems, addToCart, removeFromCart, updateQuantity, clearCart } = useCart();
console.log("🚀 cartItems from context:", cartItems);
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
  const [isClearing, setIsClearing] = useState(false);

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
        showLoader("در حال بارگذاری سبد خرید...");
        const res = await axios.get("https://api.braintest.ir/v1/pay/cart/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data?.cart?.details) {
          const details = res.data.cart.details;

          const mappedItems = details.map(item => {
  // مقدار amount پیش‌فرض 0 یا null بگذاریم
  let amount = null;

  if (item.handler_id === "wallet" && item.data?.amount) {
    amount = item.data.amount;
  }
  else if (item.handler_id === "vip" && item.data?.id) {
    // اگر می‌خوای مقدار خاصی اضافه کنی می‌تونی اینجا بگذاری
    // amount = some value if needed
  }

  return {
    id: item.id,
    title: item.title,
    price: item.price,
    quantity: item.count,
    productToken: item.token || null,
    image: item.image || "",
    handlerId: item.handler_id || "",
    amount: amount, // مقدار جدید amount اضافه شد
    data: item.data || {}, // اگر لازم داری کل data هم داشته باشی
  };
});


          setServerCartItems(mappedItems);

          clearCart();
          mappedItems.forEach(i => addToCart(i));
        } else {
          clearCart();
        }
      } catch (error) {
        console.error("خطا در دریافت موجودی کیف پول:", error);
        clearCart();
      } finally {
        hideLoader();
      }
    };

    fetchWalletBalance();
  }, []);

  // پاک کردن محصولات از سبد
  const handleClearProducts = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) {
      Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "لطفاً ابتدا وارد شوید.",
        confirmButtonText: "باشه",
      });
      return;
    }

    try {
      setIsClearing(true);
      showLoader("در حال حذف محصولات از سبد…");

      await axios.delete(
        "https://api.braintest.ir/v1/pay/cart/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          data: {
            cart: {
              total_price: 0,
              details: [],
            },
          },
        }
      );

      clearCart();
      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "سبد خرید با موفقیت خالی شد.",
        confirmButtonText: "باشه",
      });
    } catch (error) {
      console.error("خطا در حذف محصولات:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: `نمیتوان محصولات را حذف کرد: ${error.response?.data?.message || error.message}`,
        confirmButtonText: "باشه",
      });
    } finally {
      hideLoader();
      setIsClearing(false);
    }
  };

  // ارسال به سرور برای آپدیت تعداد محصول
  const updateCartOnServer = async (productToken, handlerId, count, id) => {
    const token = localStorage.getItem("loginToken");
    if (!token) {
      console.warn("🔴 No token found.");
      return;
    }

    const cleanId = id.includes("/") ? id.split("/").pop() : id;

    try {
      await axios.put(
        `https://api.braintest.ir/v1/pay/cart/${productToken}/`,
        {
          handler_id: handlerId,
          data: {
            id: cleanId,
            count,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("✅ تعداد محصول بروزرسانی شد");
    } catch (error) {
      console.error("❌ خطا در بروزرسانی تعداد:", error);
    }
  };

  // افزایش تعداد
  const handleIncrease = (id) => {
    const item = cartItems.find(i => i.id === id);
    if (item) {
      const newCount = item.quantity + 1;
      updateQuantity(id, newCount);
      if (item.productToken) {
        updateCartOnServer(item.productToken, item.handlerId || "record", newCount, id);
      }
    }
  };

  // کاهش تعداد
  const handleDecrease = (id) => {
    const item = cartItems.find(i => i.id === id);
    if (item) {
      const newCount = item.quantity - 1;
      if (newCount > 0) {
        updateQuantity(id, newCount);
        if (item.productToken) {
          updateCartOnServer(item.productToken, item.handlerId || "record", newCount, id);
        }
      } else {
        removeFromCart(id);
        if (item.productToken) {
          updateCartOnServer(item.productToken, item.handlerId || "record", 0, id);
        }
      }
    }
  };

  // حذف آیتم
  const handleRemove = async (id) => {
    const token = localStorage.getItem("loginToken");
    if (!token) {
      Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "لطفا ابتدا وارد شوید.",
        confirmButtonText: "باشه",
      });
      return;
    }

    const item = cartItems.find(i => i.id === id);
    if (!item) return;

    const productToken = item.productToken;
    const handlerId = item.handlerId || "record";

    const cleanId = id.includes("/") ? id.split("/").pop() : id;

    try {
      await axios.delete(
        `https://api.braintest.ir/v1/pay/cart/${productToken}/`,
        {
          data: {
            handler_id: handlerId,
            id: cleanId,
            count: item.quantity,
          },
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      removeFromCart(id);
      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "محصول با موفقیت حذف شد.",
        confirmButtonText: "باشه",
      });
    } catch (error) {
      console.error("خطا در حذف آیتم از سبد:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: `خطا در حذف آیتم: ${error.response?.data?.message || error.message}`,
        confirmButtonText: "باشه",
      });
    }
  };

  const finalTotal = Math.max(totalBeforeDiscount - discountAmount, 0);
  const walletUsed = useWallet ? Math.min(walletBalance, finalTotal) : 0;
  const payableAmount = finalTotal - walletUsed;

  const handleCheckout = async () => {
    try {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        Swal.fire({
          icon: "warning",
          title: "خطا",
          text: "لطفاً ابتدا وارد حساب شوید.",
          confirmButtonText: "باشه",
        });
        return;
      }

      const patchRes = await axios.patch(
        "https://api.braintest.ir/v1/pay/cart/",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (patchRes.data?.message) {
        Swal.fire({
          icon: "info",
          title: "پیام سیستم",
          text: patchRes.data.message,
          confirmButtonText: "باشه",
        });
        return; // خطا، جلوتر نرو
      }

      const { transaction } = patchRes.data;
      if (!transaction) {
        throw new Error("تراکنشی از سمت سرور ارسال نشد.");
      }

      router.push(`/wallet?transactionId=${transaction}`);

    } catch (error) {
      console.error("❌ خطا در پرداخت:", error);

      const backendMsg = error.response?.data?.message || error.message || "خطای ناشناخته";
      Swal.fire({
        icon: "error",
        title: "خطا در پرداخت",
        text: backendMsg,
        confirmButtonText: "باشه",
      });
    }
  };

  return (
    <DashboardLayout>
      <div
        className="rounded-3"
        style={{
          backgroundImage: "url('/images/e6708bde-a5dc-4078-ab02-740d9b8e26ef.jpeg')",
          zIndex: 1000,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center center",
          minHeight: "100vh",
          opacity: 0.9,
        }}
      >
        <div className="container py-5" dir="rtl">
          <h2 className="mb-4 text-light fw-bold text-center">سبد خرید</h2>

          <div className="row g-4">
            <div className="col-lg-8">
              {cartItems.length === 0 && (
                <div className="alert alert-info rounded-3">سبد خرید شما خالی است.</div>
              )}

              {cartItems.map(item => (
                <div
                  className="card mb-3 border-0 rounded-4 text-light"
                  key={`${item.id}-${item.productToken || "noToken"}`}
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
                      {item.image && item.image.trim() !== "" && (
                        <img
                          loading="lazy"
                          src={item.image}
                          alt={item.title}
                          className="img-fluid rounded-circle me-3 align-self-center"
                          style={{ width: "100px", height: "100px", objectFit: "cover" }}
                        />
                      )}
                    </div>
                    <div className="col-md-6">
                      <div className="card-body text-light">
                        <h5 className="card-title fw-bold">{item.title}</h5>
                        <p className="card-text small">
                          قیمت واحد:
                          <span className="fw-semibold">
                            {item.price?.toLocaleString()} تومان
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
                        className="btn btn-danger text-start btn-sm rounded-pill"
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
                <h5 className="mb-4 fw-bold text-light border-bottom pb-2">
                  مجموع هزینه سفارش
                </h5>

                <ul className="list-group mb-3" style={{ fontSize: 14 }}>
                  {cartItems.map(item => (
                    <li
                      key={`${item.id}-${item.productToken || "noToken"}`}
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
                      className="list-group-item d-flex justify-content-between align-items-center text-light fw-semibold"
                    >
                      <span>{selectedVip.label}</span>
                      <span>{selectedVip.day.toLocaleString()} روز</span>
                    </li>
                  )}
                  {activationKeyEnabled && activationKey.trim() && (
                    <li
                      key="activation-key"
                      className="list-group-item d-flex justify-content-between align-items-center text-light fw-bold"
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

                <h5 className="text-center fw-bold">
                  مبلغ قابل پرداخت:{" "}
                  <span className="text-danger">{payableAmount.toLocaleString()}</span>{" "}
                  تومان
                </h5>

                <button
                  className="btn btn-primary w-100 rounded-pill mt-3 mb-2"
                  onClick={handleCheckout}
                  disabled={cartItems.length === 0 || payableAmount <= 0}
                >
                  پرداخت نهایی
                </button>

                <div className="d-grid gap-2 mb-3">
                  <button
                    className="btn btn-danger rounded-pill"
                    type="button"
                    onClick={handleClearProducts}
                    disabled={isClearing}
                  >
                    {isClearing ? "در حال حذف..." : "حذف همه محصولات"}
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
