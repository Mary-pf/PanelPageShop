"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const CartPage = () => {
  const [cart, setCart] = useState({ details: [], total_price: 0 });
  const [isClearing, setIsClearing] = useState(false);

  const { showLoader, hideLoader } = useLoading();
  const router = useRouter();

  const token = typeof window !== "undefined" ? localStorage.getItem("loginToken") : null;

  // گرفتن سبد خرید از سرور
  const fetchCart = async () => {
    if (!token) return;

    try {
      showLoader("در حال بارگذاری سبد خرید...");
      const res = await axios.get("https://api.braintest.ir/v1/pay/cart/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.cart) {
        setCart(res.data.cart);
      }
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

  // افزایش تعداد محصول
const handleIncrease = async (productToken) => {
  if (!token) {
    Swal.fire({
      icon: "warning",
      title: "خطا",
      text: "لطفاً ابتدا وارد شوید.",
    });
    return;
  }

  try {
    showLoader("در حال افزایش تعداد محصول...");
    const item = cart.details.find((i) => i.token === productToken);

    if (!item) throw new Error("محصول یافت نشد.");

    // ارسال درخواست PUT به API
    await axios.put(
      `https://api.braintest.ir/v1/pay/cart/${productToken}/`,
      { count: item.count + 1 }, // فقط تعداد رو می‌فرستیم
      { headers: { Authorization: `Bearer ${token}` } }
    );

    await fetchCart(); // بروزرسانی سبد خرید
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

// کاهش تعداد محصول
const handleDecrease = async (productToken) => {
  if (!token) {
    Swal.fire({
      icon: "warning",
      title: "خطا",
      text: "لطفاً ابتدا وارد شوید.",
    });
    return;
  }

  try {
    showLoader("در حال کاهش تعداد محصول...");
    const item = cart.details.find((i) => i.token === productToken);

    if (!item) throw new Error("محصول یافت نشد.");
    if (item.count <= 1) return; // جلوگیری از کمتر شدن از 1

    // ارسال درخواست PUT به API
    await axios.put(
      `https://api.braintest.ir/v1/pay/cart/${productToken}/`,
      { count: item.count - 1 }, // فقط تعداد رو می‌فرستیم
      { headers: { Authorization: `Bearer ${token}` } }
    );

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


  // حذف یک محصول با توکن محصول
  const handleRemove = async (productToken) => {
    if (!token) {
      Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "لطفاً ابتدا وارد شوید.",
      });
      return;
    }

    try {
      showLoader("در حال حذف محصول...");
      // فرض میکنیم API حذف محصول با PATCH و ارسال payload مشخص کار میکنه
      const payload = {
        cart: {
          details: cart.details.filter((item) => item.token !== productToken),
          total_price: cart.total_price, // سرور خودش محاسبه کنه بهتره ولی اگه نیاز داشت اینجا می‌فرستیم
        },
      };

      await axios.patch("https://api.braintest.ir/v1/pay/cart/", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "محصول با موفقیت حذف شد.",
      });

      await fetchCart(); // بروزرسانی سبد خرید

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

  // حذف کل محصولات (پاکسازی سبد)
  const handleClearProducts = async () => {
    if (!token) {
      Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "لطفا ابتدا وارد شوید.",
      });
      return;
    }

    try {
      setIsClearing(true);
      showLoader("در حال حذف همه محصولات...");

      // اگر API نیاز به payload داره ارسال می‌کنیم، در غیر اینصورت حذف کل
      const payload = {
        cart: {
          details: [],
          total_price: 0,
        },
      };

      await axios.delete("https://api.braintest.ir/v1/pay/cart/", {
        headers: { Authorization: `Bearer ${token}` },
        data: payload,
      });

      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "سبد خرید با موفقیت خالی شد.",
      });

      await fetchCart();

    } catch (error) {
      console.error("خطا در حذف همه محصولات:", error);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: error.response?.data?.message || "پاکسازی سبد خرید ناموفق بود.",
      });
    } finally {
      hideLoader();
      setIsClearing(false);
    }
  };

  // پرداخت نهایی
  const handleCheckout = async () => {
    if (!token) {
      Swal.fire({
        icon: "warning",
        title: "خطا",
        text: "ابتدا وارد حساب شوید.",
      });
      return;
    }

    try {
      showLoader("در حال انجام پرداخت...");
      const patchRes = await axios.patch(
        "https://api.braintest.ir/v1/pay/cart/",
        {}, // اگر نیاز payload باشه اضافه کنیم
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (patchRes.data?.message) {
        Swal.fire({
          icon: "info",
          title: "پیام سیستم",
          text: patchRes.data.message,
        });
        return;
      }

      const { transaction } = patchRes.data;
      if (!transaction) throw new Error("تراکنشی از سرور دریافت نشد.");

      router.push(`/wallet?transactionId=${transaction}`);
    } catch (error) {
      console.error("خطا در پرداخت:", error);
      Swal.fire({
        icon: "error",
        title: "خطا در پرداخت",
        text: error.response?.data?.message || error.message || "خطای ناشناخته رخ داد.",
      });
    } finally {
      hideLoader();
    }
  };

  useEffect(() => {
    // ذخیره کلاس قبلی body
    const prevClass = document.body.className;

    // حذف کلاس light و اضافه کردن کلاس مخصوص صفحه سبد خرید
    document.body.classList.remove("light");
    document.body.classList.add("cart-bg");

    // هنگام خروج از صفحه کلاس ها را به حالت قبل برگردان
    return () => {
      document.body.className = prevClass;
    };
  }, []);

  return (
    <DashboardLayout>
      <div
        className="rounded-3"
        style={{
          // backgroundImage: "url('/images/e6708bde-a5dc-4078-ab02-740d9b8e26ef.jpeg')",
          zIndex: 1000,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center center",
          minHeight: "100vh",
          // opacity: 0.9,
        }}
      >
        <div className="container py-5" dir="rtl">
          <h2 className="mb-4 text-light fw-bold text-center">سبد خرید</h2>

          <div className="row g-4">
            <div className="col-lg-8">
              {cart.details.length === 0 && (
                <div className="alert alert-info rounded-3">سبد خرید شما خالی است.</div>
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

                        {/* <div className="d-flex align-items-center gap-3">
                          <button
                            className="btn btn-outline-light btn-sm rounded-circle"
                            onClick={() => handleDecrease(item.token)}
                            disabled={item.count <= 1}
                            aria-label={`کاهش تعداد ${item.title}`}
                          >
                            −
                          </button>
                          <span
                            className="border rounded-2 px-3 py-1 text-light"
                            style={{ minWidth: 32, textAlign: "center" }}
                          >
                            {item.count}
                          </span>
                          <button
                            className="btn btn-outline-light btn-sm rounded-circle"
                            onClick={() => handleIncrease(item.token)}
                            aria-label={`افزایش تعداد ${item.title}`}
                          >
                            +
                          </button>
                        </div> */}
                      </div>
                    </div>
                    <div className="col-md-3 text-start ps-4 pb-4">
                      <p className="mt-3 fw-semibold fs-6 text-light">
                        {(item.price * item.count).toLocaleString()} تومان
                      </p>
                      <button
                        className="btn btn-danger text-start btn-sm rounded-pill"
                        onClick={() => handleRemove(item.token)}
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

                  {/* این قسمت تخفیف، کیف پول، وی آی پی و کلید فعال‌سازی رو میشه بعدا اضافه کرد */}
                </ul>

                <h5 className="text-center fw-bold">
                  مبلغ قابل پرداخت:{" "}
                  <span className="text-danger">{cart.total_price?.toLocaleString()}</span>{" "}
                  تومان
                </h5>

                <button
                  className="btn btn-primary w-100 rounded-pill mt-3 mb-2"
                  onClick={handleCheckout}
                  disabled={cart.details.length === 0 || cart.total_price <= 0}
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
