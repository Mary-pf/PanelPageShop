"use client";

import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useCart } from "@/context/CartContext";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const CartPage = () => {
  const { cartItems, removeFromCart, clearCart, totalPrice } = useCart();
  const { showLoader, hideLoader } = useLoading();
  const router = useRouter();

  const [isClearing, setIsClearing] = useState(false);

  // =================== Remove Item ===================
  const handleRemove = async (productId) => {
    try {
      showLoader("در حال حذف محصول...");
      await removeFromCart(productId);
      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "محصول با موفقیت حذف شد.",
      });
    } catch (error) {
      console.error("خطا در حذف محصول:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: "حذف محصول انجام نشد.",
      });
    } finally {
      hideLoader();
    }
  };

  // =================== Clear Cart ===================
  const handleClearProducts = async () => {
    if (isClearing) return;
    try {
      setIsClearing(true);
      showLoader("در حال حذف همه محصولات...");
      await clearCart();
      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "سبد خرید با موفقیت خالی شد.",
      });
    } catch (error) {
      console.error("خطا در پاکسازی سبد خرید:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: "پاکسازی سبد خرید ناموفق بود.",
      });
    } finally {
      hideLoader();
      setIsClearing(false);
    }
  };

  // =================== Checkout ===================
  const handleCheckout = () => {
    if (cartItems.length === 0 || totalPrice <= 0) return;
    router.push("/checkout"); // مسیر پرداخت خودت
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
                    background: "rgba(255,255,255,0.15)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                    border: "1px solid rgba(255,255,255,0.2)",
                  }}
                >
                  <div className="row g-0 align-items-center">
                    <div className="col-md-3 p-3">
                      {item.image && (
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
                            {(item.price / item.quantity).toLocaleString()}{" "}
                            تومان
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="col-md-3 text-start ps-4 pb-4">
                      <p className="mt-3 fw-semibold fs-6 text-light">
                        {item.price?.toLocaleString()} تومان
                      </p>
                      <button
                        className="btn btn-danger text-start btn-sm rounded-pill"
                        onClick={() => handleRemove(item.id)}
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
                }}
              >
                <h5 className="mb-4 fw-bold text-light border-bottom pb-2">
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
                        {item.price?.toLocaleString()} تومان
                      </span>
                    </li>
                  ))}
                </ul>

                <h5 className="text-center fw-bold">
                  مبلغ قابل پرداخت:{" "}
                  <span className="text-danger">
                    {totalPrice?.toLocaleString()}
                  </span>{" "}
                  تومان
                </h5>

                <button
                  className="btn btn-primary w-100 rounded-pill mt-3 mb-2"
                  onClick={handleCheckout}
                  disabled={cartItems.length === 0 || totalPrice <= 0}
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
