"use client";

import React, { useState } from "react";
import "@/layout/wallet/WalletRecharge.css";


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

// useEffect(() => {
//   // فرضا API call:
//   fetch('/api/wallet/balance')
//     .then(res => res.json())
//     .then(data => setWalletBalance(data.balance))
//     .catch(err => console.error("خطا در دریافت موجودی", err));
// }, []);

const WalletRecharge = () => {
  const [walletBalance, setWalletBalance] = useState(350000); // مقدار اولیه نمونه
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [message, setMessage] = useState(null);

  const handleAmountClick = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (e) => {
    const val = e.target.value.replace(/\D/g, ""); // فقط عدد
    setCustomAmount(val);
    setSelectedAmount(null);
  };

  const finalAmount = customAmount ? Number(customAmount) : selectedAmount;

  const handlePay = () => {
    if (!finalAmount || !selectedMethod) {
      setMessage({
        type: "error",
        text: "لطفا مبلغ و روش پرداخت را انتخاب کنید.",
      });
      return;
    }
    // TODO: فراخوانی API پرداخت
    setMessage({ type: "success", text: "در حال انتقال به درگاه پرداخت..." });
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
                {/* <img src={method.logo} alt={method.name} width={30} /> */}
                <span>{method.name}</span>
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
            }`}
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
