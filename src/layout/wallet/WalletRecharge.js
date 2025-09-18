"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import "@/layout/wallet/WalletRecharge.css";
import { AiFillHome } from "react-icons/ai";
import { useRouter, useSearchParams } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const amounts = [50000, 100000, 200000, 500000];

const paymentMethods = [
  { id: 1, name: "درگاه بانک", logo: "/images/bank.svg", color: "#1E90FF" },
  { id: 2, name: "کیف پول", logo: "/images/wallet.svg", color: "#27AE60" },
  {
    id: 3,
    name: "کارت به کارت",
    logo: "/images/zarinpal.svg",
    color: "#E74C3C",
  },
];

const toPersianNumber = (num) => {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  return num.toString().replace(/\d/g, (d) => persianDigits[d]);
};

const WalletRecharge = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hideLoader } = useLoading();
  const [walletBalance, setWalletBalance] = useState(0);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [message, setMessage] = useState(null);
  const transactionId = searchParams.get("transactionId");
  const [paidAmount, setPaidAmount] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [isDiscountApplied, setIsDiscountApplied] = useState(false);
  const [loading, setLoading] = useState(false);
  const totalAmount = paidAmount + discountAmount;
  const [validPaymentMethods, setValidPaymentMethods] = useState([]);
  const [discountCode, setDiscountCode] = useState("");
  const [discountMessage, setDiscountMessage] = useState("");
  const [discountStatus, setDiscountStatus] = useState("");
  const [isPaying, setIsPaying] = useState(false);

  const topupAmountFromQuery = searchParams.get("topupAmount");

  const fetchWallet = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) return;

    try {
      const res = await axios.get(`${API_BASE}/auth/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log("💰 پاسخ کیف پول:", res.data);
      setWalletBalance(res.data.wallet || 0);

      if (res.data.vip) {
        setWalletBalance(res.data.vip.wallet || 0); // موجودی VIP
      } else {
        setWalletBalance(res.data.wallet || 0); // موجودی عادی
      }
    } catch (error) {
      console.error(
        "❌ خطا در دریافت موجودی:",
        error.response?.data || error.message,
      );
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

  const fetchCheckoutInfo = async () => {
    try {
      const token = localStorage.getItem("loginToken");
      if (!token || !transactionId) return;

      const res = await axios.get(
        `${API_BASE}
/pay/checkout/${transactionId}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const checkoutData = res.data.checkout;
      setPaidAmount(checkoutData.paid_amount || 0);
      setDiscountAmount(checkoutData.discount_amount || 0);
      setValidPaymentMethods(checkoutData.valid_payment_methods || []);

      if (checkoutData.discount_amount > 0) {
        setIsDiscountApplied(true);
      } else {
        setIsDiscountApplied(false);
      }
    } catch (error) {
      console.error("❌ خطا در دریافت اطلاعات پرداخت:", error);
    }
  };

  useEffect(() => {
    fetchCheckoutInfo();
  }, [transactionId]);

  const handleApplyDiscount = async () => {
    if (!discountCode) return false;

    try {
      const token = localStorage.getItem("loginToken");
      const response = await axios.post(
        `${API_BASE}/pay/discount/${transactionId}/${discountCode}/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const { message, status } = response.data;

      setDiscountMessage(message || "کد تخفیف با موفقیت اعمال شد.");
      setDiscountStatus("valid");

      await fetchCheckoutInfo();

      return true; // موفق
    } catch (error) {
      console.log(error);

      const msg = error.response?.data?.message || "کد تخفیف نامعتبر است.";
      setDiscountMessage(msg);
      setDiscountStatus("invalid");
      setIsDiscountApplied(false);

      return false; // ناموفق
    }
  };

  const handleRemoveDiscount = async () => {
    try {
      const token = localStorage.getItem("loginToken");
      const response = await axios.delete(
        `${API_BASE}/pay/discount/${transactionId}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log("کد تخفیف حذف شد:", response.data);

      // ریست کردن state
      setDiscountMessage("");
      setDiscountStatus("");
      setDiscountCode("");
      setIsDiscountApplied(false);

      // 🔹 دوباره گرفتن اطلاعات پرداخت
      await fetchCheckoutInfo();
    } catch (error) {
      console.error(
        "خطا در حذف کد تخفیف:",
        error.response?.data || error.message,
      );
    }
  };

  const availableMethods = paymentMethods.filter((method) =>
    validPaymentMethods.includes(method.id),
  );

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

  const handlePay = async () => {
    if (selectedMethod?.name === "کیف پول" && walletBalance < paidAmount) {
      setMessage({
        type: "error",
        text: "موجودی کیف پول شما کافی نیست.",
      });
      return;
    }

    if (!paidAmount || !selectedMethod) {
      setMessage({
        type: "error",
        text: "لطفا روش پرداخت را انتخاب کنید.",
      });
      return;
    }

    // اگر کارت به کارت است
    if (selectedMethod.name === "کارت به کارت") {
      const t_code = 1; // فرض کنیم پرداخت موفقیت‌آمیز است
      const t_num = Math.floor(Math.random() * 1000000000000000000);
      router.push(
        `/payCart?t_code=${t_code}&t_num=${t_num}&method=card-transfer&amount=${paidAmount}`,
      );
      return;
    }

    // برای سایر روش‌ها ادامه همان روند پرداخت
    try {
      setIsPaying(true);
      setMessage({ type: "success", text: "در حال انتقال به درگاه پرداخت..." });

      const token = localStorage.getItem("loginToken");
      if (!token || !transactionId) {
        setMessage({ type: "error", text: "شناسه تراکنش یا توکن معتبر نیست." });
        setIsPaying(false);
        return;
      }

      const res = await axios.post(
        `${API_BASE}/pay/checkout/${transactionId}/`,
        { method: selectedMethod.id },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.data.url) {
        window.location.href = res.data.url;
      } else {
        setMessage({ type: "error", text: "لینک پرداخت دریافت نشد." });
        setIsPaying(false);
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "پرداخت با خطا مواجه شد." });
      setIsPaying(false);
    }
  };

  return (
    <>
      <button
        onClick={() => router.push("/dashboard")}
        className="home-button-fixed"
        title="بازگشت به خانه"
      >
        <AiFillHome size={24} />
      </button>

      <div className="wallet-recharge-wrapper">
        <div className="wallet-recharge" dir="rtl">
          <h2>تکمیل نهایی سفارش</h2>

          {/* انتخاب مبلغ */}
          <div className="amount-selection mb-4">
            {/* <label>انتخاب مبلغ</label>
            <div className="d-flex gap-3 flex-wrap text-size">
              {amounts.map((amt) => (
                <button
                  key={amt}
                  className={`btn btn-outline-primary rounded px-2 py-2 ${selectedAmount === amt ? "active" : ""}`}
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
            </div> */}
          </div>

          {/* موجودی */}
          <div className="wallet-balance-box mb-3 p-3 bg-light rounded shadow-sm">
            <strong>جمع کل سفارش</strong>
            <span className="txt-size text-primary fw-bold pe-3">
              {toPersianNumber(paidAmount.toLocaleString())} تومان
            </span>
          </div>

          <div className="wallet-balance-box mb-3 p-3 bg-light rounded shadow-sm">
            <strong>تخفیف شما</strong>
            <span className="txt-size text-success fw-bold pe-3">
              {toPersianNumber(discountAmount.toLocaleString())} تومان
            </span>
          </div>

          <div
            className="input-group mb-3 summary-box position-relative"
            dir="rtl"
          >
            <input
              type="text"
              className="form-control"
              value={discountCode}
              disabled={isDiscountApplied}
              onChange={(e) => {
                setDiscountCode(e.target.value);

                // اگر دستی پاک شد، پیغام‌ها هم پاک بشن
                if (e.target.value.trim() === "") {
                  setIsDiscountApplied(false);
                  setDiscountMessage("");
                  setDiscountStatus("");
                }
              }}
            />

            {/* دکمه اعمال یا حذف کد تخفیف */}
            <button
              className={`btn rounded-2 me-3 ${
                isDiscountApplied ? "btn-outline-danger" : "btn-success"
              }`}
              type="button"
              onClick={async () => {
                if (isDiscountApplied) {
                  await handleRemoveDiscount();
                  setDiscountCode("");
                  setDiscountAmount(0);
                  setIsDiscountApplied(false);
                  setDiscountMessage("");
                  setDiscountStatus("");
                } else {
                  setLoading(true);
                  const success = await handleApplyDiscount(); // فقط اگر موفق بود
                  if (success) {
                    setIsDiscountApplied(true);
                  }
                  setLoading(false);
                }
              }}
              disabled={(!discountCode && !isDiscountApplied) || loading}
            >
              {isDiscountApplied ? "حذف" : "اعمال"}
            </button>
          </div>

          {discountMessage && (
            <div
              className={`mt-2 text-sm ${
                discountStatus === "valid" ? "text-success" : "text-danger"
              }`}
            >
              {discountMessage}
            </div>
          )}

          {/* روش پرداخت */}
          <div className="payment-methods mb-4">
            <label>روش پرداخت</label>
            <div className="d-flex gap-3">
              {paymentMethods.map((method) => {
                const isDisabled = !validPaymentMethods.includes(method.id);
                return (
                  <div
                    key={method.id}
                    className={`payment-card ${selectedMethod?.id === method.id ? "selected" : ""}`}
                    onClick={() => {
                      if (!isDisabled) setSelectedMethod(method);
                    }}
                    style={{
                      "--selected-color": method.color,
                      "--selected-color-shadow": method.color + "80",
                      height: 50,
                      opacity: isDisabled ? 0.5 : 1,
                      cursor: isDisabled ? "not-allowed" : "pointer",
                    }}
                  >
                    <span style={{ fontSize: "14px" }}>{method.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* خلاصه و دکمه پرداخت */}
          <div className="summary-box">
            <div>
              <div>مبلغ قابل پرداخت:</div>
              <div className="fs-4 fw-bold">
                {toPersianNumber(paidAmount.toLocaleString())} تومان
              </div>

              {selectedMethod && selectedMethod.name !== "کیف پول" && (
                <div
                  className="mt-2"
                  style={{ fontSize: "0.85rem", color: "#555" }}
                >
                  ۱۰٪ مالیات بر ارزش افزوده به مبلغ قابل پرداخت اضافه خواهد شد
                </div>
              )}

              <div>
                روش پرداخت: {selectedMethod ? selectedMethod.name : "-"}
              </div>

              {selectedMethod?.name === "کیف پول" && (
                <div className="wallet-balance-box mb-3 bg-light rounded shadow-sm">
                  <div>موجودی کیف پول:</div>
                  <div className="txt-size fw-bold">
                    {toPersianNumber(walletBalance.toLocaleString())} تومان
                  </div>
                </div>
              )}
            </div>
            <button onClick={handlePay} disabled={isPaying}>
              {isPaying ? "در حال انتقال به درگاه..." : "پرداخت"}
            </button>
          </div>

          {/* پیام */}
          {message && (
            <div
              className={`alert ${message.type === "success" ? "alert-success" : "alert-danger"} mt-3`}
              role="alert"
            >
              {message.text}
            </div>
          )}
        </div>
      </div>

      {/* 🔹 استایل دکمه فیکس */}
      <style jsx>{`
        .home-button-fixed {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 9999;
          background: #ffffff;
          border: 1px solid #ddd;
          border-radius: 50%;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .home-button-fixed:hover {
          background-color: #f8f9fa;
          transform: scale(1.05);
        }
      `}</style>
    </>
  );
};

export default WalletRecharge;
