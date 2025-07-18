"use client";

import React, { useState, useEffect } from "react";
// import axios from "axios";
import axios from '@/lib/axiosInstance';

import "@/layout/wallet/WalletRecharge.css";

import { useLoading } from '@/context/LoadingContext';
import { useSearchParams } from 'next/navigation';


const API_BASE = "https://api.braintest.ir/v1";

const amounts = [50000, 100000, 200000, 500000];

const paymentMethods = [
  
  { id: 1, name: "درگاه بانک", logo: "/images/bank.svg", color: "#1E90FF" },
  {
    id: 2,
    name: "کیف پول داخلی",
    logo: "/images/wallet.svg",
    color: "#27AE60",
  },
  { id: 3, name: "زرین‌پال", logo: "/images/zarinpal.svg", color: "#E74C3C" },
];

const toPersianNumber = (num) => {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  return num.toString().replace(/\d/g, (d) => persianDigits[d]);
};


const WalletRecharge = () => {
  const searchParams = useSearchParams();
  const { hideLoader } = useLoading();
  const [walletBalance, setWalletBalance] = useState(0);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [message, setMessage] = useState(null);

   const topupAmountFromQuery = searchParams.get('topupAmount');

  // ✅ دریافت موجودی از سرور
  const fetchWallet = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) return;

    try {
      const res = await axios.get(`${API_BASE}/auth/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        
      });
      setWalletBalance(res.data.wallet || 0);
    } catch (error) {
      console.error("❌ خطا در دریافت موجودی:", error.response?.data || error.message);
    }
  };

   useEffect(() => {
    if (topupAmountFromQuery) {
      setSelectedAmount(Number(topupAmountFromQuery));
    }
  }, [topupAmountFromQuery]);
  
useEffect(() => {
  hideLoader();
}, []);

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleAmountClick = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (e) => {
    const val = e.target.value.replace(/\D/g, "");
    setCustomAmount(val);
    setSelectedAmount(null);
  };

  const finalAmount = customAmount ? Number(customAmount) : selectedAmount;

  // ✅‌ شبیه‌سازی پرداخت و بروزرسانی
  const handlePay = async () => {
    if (!finalAmount || !selectedMethod) {
      setMessage({
        type: "error",
        text: "لطفا مبلغ و روش پرداخت را انتخاب کنید.",
      });
      return;
    }

    try {
      setMessage({ type: "success", text: "در حال انتقال به درگاه پرداخت..." });

      // 🔻 اینجا جایگزین کن با پرداخت واقعی به سرور در آینده
      await new Promise((resolve) => setTimeout(resolve, 2000)); // شبیه‌سازی پرداخت

      // بعد از پرداخت، دوباره موجودی رو دریافت کن
      fetchWallet();
    } catch (error) {
      setMessage({ type: "error", text: "پرداخت با خطا مواجه شد." });
    }
  };

  return (
    <div className="wallet-recharge-wrapper">
      <div className="wallet-recharge" dir="rtl">
        <h2>شارژ کیف پول</h2>

        {/* انتخاب مبلغ */}
        <div className="amount-selection mb-4">
          <label>انتخاب مبلغ</label>
          <div className="d-flex gap-3 flex-wrap text-size">
            {amounts.map((amt) => (
              <button
                key={amt}
                className={`btn btn-outline-primary rounded px-2 py-2 ${
                  selectedAmount === amt ? "active" : ""
                }`}
                onClick={() => handleAmountClick(amt)}
                style={{ userSelect: "none", maxWidth: 140 }}
              >
                {toPersianNumber(amt)} تومان
              </button>
            ))}
            <input
              type="text"
              placeholder="مبلغ دلخواه"
              value={customAmount}
              onChange={handleCustomAmountChange}
              className="form-control w-auto"
              style={{ maxWidth: 120 }}
            />
          </div>
        </div>

        {/* موجودی */}
        <div className="wallet-balance-box mb-3 p-3 bg-light rounded shadow-sm">
          <strong>موجودی فعلی کیف پول:</strong>
          <span className="txt-size text-primary fw-bold">
            {toPersianNumber(walletBalance)} تومان
          </span>
        </div>

        {/* انتخاب روش پرداخت */}
        <div className="payment-methods mb-4">
          <label>روش پرداخت</label>
          <div className="d-flex gap-3">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                className={`payment-card ${
                  selectedMethod?.id === method.id ? "selected" : ""
                }`}
                onClick={() => setSelectedMethod(method)}
                style={{
                  "--selected-color": method.color,
                  "--selected-color-shadow": method.color + "80",
                  height: 50,
                }}
              >
                <span style={{fontSize: "14px"}}>{method.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* خلاصه و تایید */}
        <div className="summary-box">
          <div>
            <div>مبلغ قابل پرداخت:</div>
            <div className="fs-4 fw-bold">
              {finalAmount ? toPersianNumber(finalAmount) : "-"} تومان
            </div>
            <div>روش پرداخت: {selectedMethod ? selectedMethod.name : "-"}</div>
          </div>
          <button onClick={handlePay}>پرداخت</button>
        </div>

        {/* پیام موفقیت یا خطا */}
        {message && (
          <div
            className={`alert ${
              message.type === "success" ? "alert-success" : "alert-danger"
            } mt-3`}
            role="alert"
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletRecharge;
