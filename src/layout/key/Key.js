"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  FaWallet,
  FaGift,
  FaPlus,
  FaCoins,
  FaStar,
  FaChevronRight,
} from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { useGlobalUI } from "@/context/GlobalUIContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

function fmt(number) {
  if (number === null || number === undefined) return "...";
  return Number(number).toLocaleString();
}

export default function Wallet() {
  const { addToCart } = useCart();
  const { showLoader, hideLoader, showToast } = useGlobalUI();

  const [walletBalance, setWalletBalance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const didFetchWallet = useRef(false);

  useEffect(() => {
    if (didFetchWallet.current) return;
    didFetchWallet.current = true;

    const fetchWallet = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;

      showLoader("در حال دریافت موجودی کیف پول...");
      try {
        const res = await axios.get(`${API_BASE}/auth/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWalletBalance(res.data.wallet || 0);
      } catch (error) {
        setWalletBalance(0);
        showToast("خطا در دریافت موجودی کیف پول", "danger");
      } finally {
        hideLoader();
      }
    };

    fetchWallet();
  }, [showLoader, hideLoader, showToast]);

  const packages = [
    { id: 1, price: 40000, label: "بسته کوچک", tag: "مقرون‌به‌صرفه" },
    { id: 2, price: 187000, label: "پیشنهادی", tag: "پرفروش" },
    { id: 3, price: 350000, label: "مناسب", tag: "محبوب" },
    { id: 4, price: 650000, label: "ویژه", tag: "صرفه‌جو" },
    { id: 5, price: 1500000, label: "اقتصادی", tag: "بهترین ارزش" },
  ];

  const handleCharge = async (amount) => {
    const token = localStorage.getItem("loginToken");
    if (!token) {
      showToast("لطفا ابتدا وارد شوید.", "warning");
      return;
    }

    const payload = {
      handler_id: "wallet",
      data: { amount },
    };

    setLoading(true);
    showLoader("در حال انتقال به سبد خرید...");
    try {
      await axios.post(`${API_BASE}/pay/cart/`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      addToCart({
        id: `wallet-${Date.now()}`,
        title: `شارژ ${amount.toLocaleString()} تومان`,
        price: amount,
        handler: "wallet",
      });

      showToast("مبلغ به سبد خرید منتقل شد", "success");
    } catch (error) {
      console.error("خطا در انتقال به سبد خرید:", error);
      showToast("خطا در عملیات. لطفا دوباره تلاش کنید.", "danger");
    } finally {
      hideLoader();
      setLoading(false);
    }
  };

  const handleCustomCharge = () => {
    const numericAmount = Number(customAmount.toString().replace(/,/g, ""));
    if (!numericAmount || numericAmount < 10000) {
      showToast("لطفا مبلغ معتبر (حداقل ۱۰,۰۰۰ تومان) وارد کنید", "warning");
      return;
    }
    handleCharge(numericAmount);
  };

  const onInput = (val) => {
    const clean = val.toString().replace(/[^0-9]/g, "");
    if (!clean) return setCustomAmount("");
    setCustomAmount(Number(clean).toLocaleString());
  };

  return (
    <div className="wallet-root py-5" dir="rtl">
      <div className="container" style={{ maxWidth: 1100 }}>
        {/* HERO */}
        <div className="row g-4 align-items-center mb-4">
          <div className="col-md-7">
            <div className="hero-card position-relative overflow-hidden rounded-4 p-4 shadow-sm">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="d-flex align-items-center gap-3">
                    <div className="icon-wrap d-flex align-items-center justify-content-center rounded-circle">
                      <FaWallet size={24} />
                    </div>

                    <div>
                      <h3 className="mb-2 fw-bold text-dark">کیف پول</h3>
                      <div className="small text-muted">
                        شارژ امن، سریع و قابل اعتماد
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 d-flex align-items-center gap-4">
                    <div className="ms-auto d-flex gap-2">
                      <button
                        className="btn btn-outline-dark btn-lg d-flex align-items-center gap-2"
                        onClick={() => handleCharge(200000)}
                        disabled={loading}
                        aria-label="شارژ پیشنهادی"
                      >
                        <FaStar /> شارژ پیشنهادی
                      </button>
                      <button
                        className="btn btn-light btn-lg d-flex align-items-center gap-2"
                        onClick={() =>
                          window.scrollTo({
                            top: document.body.scrollHeight - 600,
                            behavior: "smooth",
                          })
                        }
                        aria-label="رفتن به بخش شارژ دلخواه"
                      >
                        <FaPlus /> شارژ دلخواه
                      </button>
                    </div>
                  </div>
                </div>

                <div className="hero-illustration d-none d-md-block">
                  <svg width="160" height="160" viewBox="0 0 200 200">
                    <defs>
                      <linearGradient id="gA" x1="0%" x2="100%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="100"
                      cy="90"
                      r="80"
                      fill="url(#gA)"
                      opacity="0.08"
                    />
                  </svg>
                </div>
              </div>

              <div className="w-100 position-absolute bottom-0 start-0 p-3">
                <div className="d-flex gap-3 align-items-center">
                  {/* <div className="small text-muted">روش پرداخت</div> */}
                  {/* <div className="fw-bold text-dark">آنلاین</div> */}
                  {/* <div className="ms-auto small text-muted">پشتیبانی ۲۴/۷</div> */}
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-5">
            <div className="quick-actions rounded-4 p-3 shadow-sm h-100 glass-box">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div>
                  {/* <div className="small text-muted">فعالیت اخیر</div> */}
                  <div className="fw-bold text-dark">شارژ و خرید</div>
                </div>
              </div>

              <div className="d-flex flex-column gap-2">
                <button
                  className="btn btn-outline-secondary d-flex justify-content-between align-items-center"
                  onClick={() => handleCharge(40000)}
                >
                  <div>شارژ سریع ۴۰,۰۰۰ تومان</div>
                  <FaChevronRight />
                </button>
                <button
                  className="btn btn-outline-secondary d-flex justify-content-between align-items-center"
                  onClick={() => handleCharge(350000)}
                >
                  <div>شارژ ویژه ۳۵۰,۰۰۰ تومان</div>
                  <FaChevronRight />
                </button>

                <div className="mt-2 small text-muted">
                  برای مبلغ دلخواه به پایین صفحه بروید
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PACKAGES */}
        <div className="row g-3 mb-4">
          {packages.map((pkg, idx) => (
            <div key={pkg.id} className="col-lg-4 col-md-6">
              <div
                role="button"
                tabIndex={0}
                className={`pkg-card rounded-4 p-3 h-100 shadow-sm d-flex flex-column justify-content-between ${idx === 1 ? "pkg-featured" : ""}`}
                onClick={() => handleCharge(pkg.price)}
                onKeyDown={(e) => e.key === "Enter" && handleCharge(pkg.price)}
                aria-label={`شارژ ${pkg.price.toLocaleString()} تومان - ${pkg.label}`}
              >
                <div>
                  <div className="d-flex align-items-start justify-content-between">
                    <div>
                      <div className="small text-muted">{pkg.tag}</div>
                      <div className="fw-bold h5 mt-1 text-dark">
                        {pkg.price.toLocaleString()} تومان
                      </div>
                    </div>

                    {idx === 1 ? (
                      <div className="badge rounded-pill bg-dark text-white d-flex align-items-center px-3 py-1 shadow-sm">
                        <FaStar className="me-2" /> پیشنهاد
                      </div>
                    ) : (
                      <div className="badge rounded-pill bg-dark text-white d-flex align-items-center px-3 py-1 shadow-sm">
                        {pkg.label}
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    <div className="progress" style={{ height: 8 }}>
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{
                          width: `${Math.min(100, (pkg.price / 1500000) * 100)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center mt-3">
                  <div className="small text-muted">پرداخت امن</div>
                  <button
                    className="btn btn-sm btn-outline-dark"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCharge(pkg.price);
                    }}
                    disabled={loading}
                  >
                    انتخاب
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CUSTOM AMOUNT */}
        {/* <div className="card p-4 rounded-4 shadow-sm"> */}
        <div className="row g-3 align-items-center justify-content-center">
          <div className="col-md-7">
            <label className="form-label fw-bold mb-1 text-dark">
              مبلغ دلخواه (تومان)
            </label>
            <div className="input-group shadow-sm rounded-3 overflow-hidden">
              <input
                type="text"
                className="form-control form-control-lg text-center border-0 text-dark"
                placeholder="مثلا 50,000"
                value={customAmount}
                onChange={(e) => onInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCustomCharge();
                }}
                aria-label="مبلغ دلخواه به تومان"
              />
              <span className="input-group-text bg-white border-0">تومان</span>
              <button
                className="btn btn-lg btn-submit d-flex align-items-center gap-2"
                onClick={handleCustomCharge}
                disabled={loading}
              >
                <FaPlus /> {loading ? "در حال ارسال..." : "شارژ کیف پول"}
              </button>
            </div>
            <div className="form-text mt-2 text-muted">حداقل ۱۰,۰۰۰ تومان</div>
          </div>
        </div>
        {/* </div> */}
      </div>

      <style jsx>{`
        :root {
          --page-bg: #ffffff;
          --card-bg: rgba(255, 255, 255, 0.72);
          --card-border: rgba(17, 24, 39, 0.06);
          --text-dark: #0f172a;
          --muted: #6b7280;
          --accent: #111827;
        }

        .wallet-root {
          background: var(--page-bg);
          padding-bottom: 120px;
          color: var(--text-dark);
        }

        .hero-card {
          background: #bad777ff;
          border: 1px solid var(--card-border);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          box-shadow: 0 8px 30px rgba(15, 23, 42, 0.06);
        }
          
        .form-control{
            border-radius: 0 !important;
        }

        .icon-wrap {
          width: 52px;
          height: 52px;
          background: rgba(255, 255, 255, 0.9);
          color: var(--accent);
          box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
        }

        .balance {
          color: var(--accent);
        }

        .pkg-card {
          background: #ecf39e;
          border: 1px solid rgba(15, 23, 42, 0.04);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          cursor: pointer;
          transition:
            transform 0.22s cubic-bezier(0.2, 0.9, 0.2, 1),
            box-shadow 0.22s,
            border-color 0.22s;
        }
        .pkg-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 18px 40px rgba(15, 23, 42, 0.06);
        }
        .pkg-featured {
          border: 1px solid rgba(17, 24, 39, 0.08);
          box-shadow: 0 14px 36px rgba(17, 24, 39, 0.06);
        }

        .glass-box {
          background: rgb(253, 247, 247);
          border: 1px solid var(--card-border);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          box-shadow: 0 8px 30px rgba(15, 23, 42, 0.06);
        }

        .btn-submit {
          background: linear-gradient(
            90deg,
            #90a955,
            rgba(158, 166, 177, 0.95)
          );
          color: #fff;
          border: none;
        }
        .btn-submit:disabled {
          opacity: 0.7;
        }

        .quick-actions .btn {
          justify-content: space-between;
          height: 45px;
        }
        .stat-box {
          background: rgba(255, 255, 255, 0.66);
          min-width: 100px;
          border: 1px solid rgba(15, 23, 42, 0.04);
        }

        /* progress bar subtle */
        .progress {
          background: rgba(15, 23, 42, 0.04);
        }
        .progress-bar {
          background: linear-gradient(
            90deg,
            rgba(17, 24, 39, 0.85),
            rgba(75, 85, 99, 0.85)
          );
        }

        /* responsive tweaks */
        @media (max-width: 768px) {
          .hero-illustration {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
