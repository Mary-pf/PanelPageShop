"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useCart } from "@/context/CartContext";
import Swal from "sweetalert2";

import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const CartPage = () => {
  const {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalPrice,
  } = useCart();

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
  const vipPrice = vipEnabled && selectedVip ? selectedVip.price : 0;
  const totalBeforeDiscount = totalPrice + vipPrice;

  const finalTotal = Math.max(totalBeforeDiscount - discountAmount, 0);
  const walletUsed = useWallet ? Math.min(walletBalance, finalTotal) : 0;
  const payableAmount = finalTotal - walletUsed;

  // گرفتن موجودی کیف پول (مثلا یکبار)
  useEffect(() => {
    const fetchWalletBalance = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;

      try {
        showLoader("در حال بارگذاری موجودی کیف پول...");
        // اینجا درخواست API واقعی بزن برای کیف پول
        // فرض می‌کنیم 1000000 تومان موجودی داریم
        setWalletBalance(1000000);
      } catch (error) {
        console.error(error);
      } finally {
        hideLoader();
      }
    };
    fetchWalletBalance();
  }, []);

  // دکمه افزایش تعداد
  const handleIncrease = (id) => {
    const item = cartItems.find(i => i.id === id);
    if (item) {
      updateQuantity(id, item.quantity + 1);
    }
  };

  // دکمه کاهش تعداد
  const handleDecrease = (id) => {
    const item = cartItems.find(i => i.id === id);
    if (item) {
      if (item.quantity > 1) {
        updateQuantity(id, item.quantity - 1);
      } else {
        removeFromCart(id);
      }
    }
  };

  // حذف آیتم
  const handleRemove = (id) => {
    removeFromCart(id);
  };

  // حذف همه محصولات
  const handleClearProducts = () => {
    clearCart();
    Swal.fire({
      icon: "success",
      title: "موفقیت",
      text: "سبد خرید با موفقیت خالی شد.",
      confirmButtonText: "باشه",
    });
  };

  // پرداخت نهایی (فرضی)
  const handleCheckout = async () => {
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

    if (cartItems.length === 0) {
      Swal.fire({
        icon: "info",
        title: "سبد خرید خالی است",
        confirmButtonText: "باشه",
      });
      return;
    }

    // اینجا درخواست پرداخت بفرست یا کار خودتو انجام بده
    Swal.fire({
      icon: "success",
      title: "پرداخت انجام شد",
      text: "پرداخت شما با موفقیت ثبت شد.",
      confirmButtonText: "باشه",
    });
    // می‌تونی بعد از پرداخت مثلا redirect کنی یا clearCart بزنی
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
