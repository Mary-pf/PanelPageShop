"use client";

import {
  fetchCartAPI,
  increaseCartItem,
  decreaseCartItem,
  removeCartItem,
  clearCart,
  checkoutCart,
} from "@/api/api";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const CartPage = () => {
  const [cart, setCart] = useState({ details: [], total_price: 0 });
  const [isClearing, setIsClearing] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const { showLoader, hideLoader } = useLoading();
  const router = useRouter();
  const token =
    typeof window !== "undefined" ? localStorage.getItem("loginToken") : null;

  // =================== Fetch Cart ===================
  const fetchCart = async () => {
    if (!token) return;
    try {
      showLoader("در حال بارگذاری سبد خرید...");
      const cartData = await fetchCartAPI(token);
      setCart(cartData || { details: [], total_price: 0 });
    } catch (error) {
      console.error("خطا در دریافت سبد خرید:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: "بارگذاری سبد خرید ناموفق بود. لطفا دوباره تلاش کنید.",
      });
    } finally {
      hideLoader();
    }
  };

  useEffect(() => {
    fetchCart();
  }, [token]);

  // =================== Increase / Decrease ===================
  const handleIncrease = async (productToken) => {
    if (!token)
      return Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "لطفاً ابتدا وارد شوید.",
      });
    try {
      showLoader("در حال افزایش تعداد محصول...");
      const item = cart.details.find((i) => i.token === productToken);
      if (!item) throw new Error("محصول یافت نشد.");
      await increaseCartItem(token, productToken, item.count + 1);
      await fetchCart();
    } catch (error) {
      console.error("خطا در افزایش تعداد:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: error.response?.data?.message || "افزایش تعداد انجام نشد.",
      });
    } finally {
      hideLoader();
    }
  };

  const handleDecrease = async (productToken) => {
    if (!token)
      return Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "لطفاً ابتدا وارد شوید.",
      });
    try {
      showLoader("در حال کاهش تعداد محصول...");
      const item = cart.details.find((i) => i.token === productToken);
      if (!item) throw new Error("محصول یافت نشد.");
      if (item.count <= 1) return;
      await decreaseCartItem(token, productToken, item.count - 1);
      await fetchCart();
    } catch (error) {
      console.error("خطا در کاهش تعداد:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: error.response?.data?.message || "کاهش تعداد انجام نشد.",
      });
    } finally {
      hideLoader();
    }
  };

  // =================== Remove / Clear ===================
  const handleRemove = async (productToken) => {
    if (!token)
      return Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "ابتدا وارد شوید.",
      });

    try {
      console.log("Deleting product", productToken);

      showLoader("در حال حذف محصول...");
      const res = await removeCartItem(token, productToken); // فقط توکن همان محصول
      console.log("delete response:", `/pay/cart/${productToken}/`);
      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "محصول با موفقیت حذف شد.",
      });
      await fetchCart(); // بروزرسانی سبد
    } catch (error) {
      console.error("خطا در حذف محصول:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: error.response?.data?.message || "حذف محصول انجام نشد.",
      });
    } finally {
      hideLoader();
    }
  };

  const handleClearProducts = async () => {
    if (!token)
      return Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "لطفا ابتدا وارد شوید.",
      });

    if (isClearing) return; // جلوگیری از چند بار کلیک

    try {
      setIsClearing(true);
      showLoader("در حال حذف همه محصولات...");

      const res = await clearCart(token);

      // بررسی status پاسخ موفق
      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "سبد خرید با موفقیت خالی شد.",
      });
      await fetchCart(); // یکبار fetch بعد از پاکسازی
    } catch (error) {
      console.error("خطا در حذف همه محصولات:", error);

      // بررسی اگر status 302 بود
      if (error.response?.status === 302) {
        // return Swal.fire({
        //   icon: "success",
        //   title: "موفقیت",
        //   text: "سبد خرید با موفقیت پاک شد. برای اعمال تغییرات لطفا صفحه را رفرش کنید.",
        // });
      }

      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "سبد خرید با موفقیت پاک شد. برای اعمال تغییرات لطفا صفحه را رفرش کنید.",
      });
      // سایر خطاها
      // Swal.fire({
      //   icon: "error",
      //   title: "خطا",
      //   text: error.response?.data?.message || "پاکسازی سبد خرید ناموفق بود.",
      // });
    } finally {
      hideLoader();
      setIsClearing(false);
    }
  };

  // =================== Checkout ===================
  const handleCheckout = async () => {
    if (!token)
      return Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "ابتدا وارد حساب شوید.",
      });
    try {
      setIsCheckingOut(true);
      showLoader(
        <span style={{ color: "white" }}>در حال انجام پرداخت...</span>,
      );
      const res = await checkoutCart(token);
      if (res?.message) {
        Swal.fire({ icon: "info", title: "پیام سیستم", text: res.message });
        return;
      }
      const { transaction } = res;
      if (!transaction) throw new Error("تراکنشی از سرور دریافت نشد.");
      router.push(`/wallet?transactionId=${transaction}`);
    } catch (error) {
      console.error("خطا در پرداخت:", error);
      Swal.fire({
        icon: "error",
        title: "خطا در پرداخت",
        text:
          error.response?.data?.message ||
          error.message ||
          "خطای ناشناخته رخ داد.",
      });
      setIsCheckingOut(false);
    } finally {
      hideLoader();
    }
  };

  // =================== Body Class ===================
  useEffect(() => {
    const prevClass = document.body.className;
    document.body.classList.remove("light");
    document.body.classList.add("cart-bg");
    return () => {
      document.body.className = prevClass;
    };
  }, []);

  // =================== Render ===================
  return (
    <DashboardLayout>
      <div
        className="rounded-3"
        style={{ zIndex: 1000, backgroundSize: "cover", minHeight: "100vh" }}
      >
        <div className="container py-5" dir="rtl">
          <h2 className="mb-4 text-light fw-bold text-center">سبد خرید</h2>

          <div className="row g-4">
            <div className="col-lg-8">
              {cart.details.length === 0 && (
                <div className="alert alert-info rounded-3">
                  سبد خرید شما خالی است.
                </div>
              )}

              {cart.details.map((item) => (
                <div
                  className="card mb-3 border-0 rounded-4 text-light"
                  key={item.token}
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
                          style={{
                            width: "100px",
                            height: "100px",
                            objectFit: "cover",
                          }}
                        />
                      )}
                    </div>
                    <div className="col-md-6">
                      <div className="card-body text-light">
                        <h5 className="card-title fw-bold">{item.title}</h5>
                        <p className="card-text small">
                          قیمت واحد:{" "}
                          <span className="fw-semibold">
                            {item.price?.toLocaleString()} تومان
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="col-md-3 text-start ps-4 pb-4">
                      <p className="mt-3 fw-semibold fs-6 text-light">
                        {(item.price * item.count).toLocaleString()} تومان
                      </p>
                      <button
                        className="btn btn-danger text-start btn-sm rounded-pill"
                        onClick={() => {
                          console.log("clicked item:", item);
                          console.log("item.token:", item.token);
                          handleRemove(item.token);
                        }}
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
                  {cart.details.map((item) => (
                    <li
                      key={item.token}
                      className="list-group-item d-flex justify-content-between align-items-center"
                    >
                      <span className="text-light">
                        {item.title} × {item.count}
                      </span>
                      <span className="fw-bold text-light">
                        {(item.price * item.count).toLocaleString()} تومان
                      </span>
                    </li>
                  ))}
                </ul>

                <h5 className="text-center fw-bold">
                  مبلغ قابل پرداخت:{" "}
                  <span className="text-danger">
                    {cart.total_price?.toLocaleString()}
                  </span>{" "}
                  تومان
                </h5>

                <button
                  className="btn btn-primary w-100 rounded-pill mt-3 mb-2"
                  onClick={handleCheckout}
                  disabled={
                    cart.details.length === 0 ||
                    cart.total_price <= 0 ||
                    isCheckingOut
                  }
                >
                  {isCheckingOut
                    ? "در حال ارسال به صفحه تسویه حساب..."
                    : "پرداخت نهایی"}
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
