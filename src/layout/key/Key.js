"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useCart } from "@/context/CartContext";
import { useGlobalUI } from "@/context/GlobalUIContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const Wallet = () => {
  const { addToCart } = useCart();
  const [walletBalance, setWalletBalance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const { showLoader, hideLoader, showToast } = useGlobalUI();

const didFetchWallet = useRef(false);

useEffect(() => {
  if (didFetchWallet.current) return; // اگر قبلاً اجرا شده، از اجرا دوباره جلوگیری شود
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
    { id: 1, price: 40000 },
    { id: 2, price: 187000 },
    { id: 3, price: 350000 },
    { id: 4, price: 650000 },
    { id: 5, price: 1500000 },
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
      const res = await axios.post(`${API_BASE}/pay/cart/`, payload, {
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
    const numericAmount = Number(customAmount.replace(/,/g, ""));
    if (!numericAmount || numericAmount < 10000) {
      showToast("لطفا مبلغ معتبر (حداقل ۱۰,۰۰۰ تومان) وارد کنید", "warning");
      return;
    }
    handleCharge(numericAmount);
  };

  const formatNumber = (value) => {
    const numeric = value.replace(/,/g, "");
    if (!numeric) return "";
    return Number(numeric).toLocaleString();
  };

  return (
    <div
      className="min-vh-100 d-flex flex-column align-items-center py-5 px-3"
      // style={{ background: "linear-gradient(135deg, #0f172a, #1e293b)" }}
      dir="rtl"
    >
      <div className="text-center text-white mb-5">
        <h2 className="fw-bold display-5">شارژ کیف پول</h2>
      </div>

      {walletBalance !== null && (
        <div
          className="card shadow-lg text-center text-white mb-5 p-4 rounded-5 w-100"
          style={{
            maxWidth: 500,
            background: "linear-gradient(90deg, #22c55e, #16a34a)",
          }}
        >
          <h6 className="fw-semibold">موجودی فعلی</h6>
          <h2 className="fw-bold">{walletBalance.toLocaleString()} تومان</h2>
        </div>
      )}

      <div
        className="row g-4 mb-5 w-100 justify-content-center"
        style={{ maxWidth: 1000 }}
      >
        {packages.map((pkg) => (
          <div key={pkg.id} className="col-md-4 col-sm-6">
            <div
              className="card shadow-lg text-center border-0 rounded-5 h-100 p-4 d-flex flex-column justify-content-center align-items-center"
              style={{
                background: "#1e293b",
                color: "#fff",
                cursor: "pointer",
                transition: "transform 0.3s, box-shadow 0.3s",
              }}
              onClick={() => handleCharge(pkg.price)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-10px)";
                e.currentTarget.style.boxShadow =
                  "0 15px 25px rgba(0,0,0,0.5)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 5px 15px rgba(0,0,0,0.3)";
              }}
            >
              <h4 className="fw-bold mb-2">{pkg.price.toLocaleString()} تومان</h4>
            </div>
          </div>
        ))}
      </div>

      <div
        className="card shadow-lg p-4 text-center bg-dark text-white rounded-5 w-100"
        style={{ maxWidth: 500 }}
      >
        <label className="form-label fw-bold mb-2">
          مبلغ دلخواه (تومان)
        </label>
        <input
          type="text"
          className="form-control text-center mb-3 rounded-4 bg-gray-800 border-0 text-white"
          placeholder="مثلا 50,000"
          value={customAmount}
          onChange={(e) => setCustomAmount(formatNumber(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleCustomCharge();
          }}
        />
        <button
          className="btn w-100 rounded-4 py-2 fw-semibold"
          style={{
            background: "linear-gradient(90deg, #22c55e, #16a34a)",
            border: "none",
          }}
          onClick={handleCustomCharge}
          disabled={loading}
        >
          {loading ? "در حال ارسال..." : "شارژ کیف پول"}
        </button>
      </div>
    </div>
  );
};

export default Wallet;
