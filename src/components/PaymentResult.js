"use client";

import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { BsCheckCircle, BsXCircle, BsExclamationCircle } from "react-icons/bs";

const PaymentResult = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // دریافت پارامترها
  const amount = searchParams.get("amount");
  const t_code = searchParams.get("t_code");
  const t_num = searchParams.get("t_num");
  const method = searchParams.get("method");

  const formattedAmount = Number(amount) || 0;
  const date = searchParams.get("date") || new Date().toLocaleString("fa-IR");

  // مشخصات کارت به کارت
  const cardCompany = "پیشگان پردازش هوشمند داده";
  const cardNumber = "6219 8688 0182 6789";

  // مقداردهی بر اساس t_code
  let title = "";
  let message = "";
  let bgColor = "";
  let textColor = "";
  let boxColor = "";
  let buttonColor = "";
  let Icon = null;

  switch (t_code) {
    case "1":
      title = "پرداخت موفقیت‌آمیز بود";
      message = "پرداخت شما با موفقیت انجام شد.";
      bgColor = "#d4edda";
      textColor = "#155724";
      boxColor = "#c3e6cb";
      buttonColor = "#28a745";
      Icon = <BsCheckCircle size={64} color="#28a745" />;
      break;

    case "2":
      title = "خطای بانکی رخ داده است";
      message =
        "در صورتی که پولی از حساب شما کسر شده است تا 72 ساعت آینده برمیگردد.";
      bgColor = "#f8d7da";
      textColor = "#721c24";
      boxColor = "#f5c6cb";
      buttonColor = "#dc3545";
      Icon = <BsXCircle size={64} color="#dc3545" />;
      break;

    case "3":
      title = "اعتبار کیف پول کافی نیست";
      message =
        " کیف پول شما شارژ کافی ندارد، لطفاً کیف پول خود را شارژ کرده و مجدد اقدام کنید.";
      bgColor = "#fff3cd";
      textColor = "#856404";
      boxColor = "#ffeeba";
      buttonColor = "#ffc107";
      Icon = <BsExclamationCircle size={64} color="#ffc107" />;
      break;

    case "4":
      title = "مشکل در پرداخت";
      message =
        "لطفاً این کد پیگیری را به پشتیبانی ارسال کنید، تا اطلاعات برای شما ارسال شود.";
      bgColor = "#d1ecf1";
      textColor = "#0c5460";
      boxColor = "#bee5eb";
      buttonColor = "#17a2b8";
      Icon = <BsExclamationCircle size={64} color="#17a2b8" />;
      break;

    default:
      title = "وضعیت پرداخت نامشخص است";
      message = "لطفاً با پشتیبانی تماس بگیرید.";
      bgColor = "#f8d7da";
      textColor = "#721c24";
      boxColor = "#f5c6cb";
      buttonColor = "#dc3545";
      Icon = <BsXCircle size={64} color="#dc3545" />;
      break;
  }

  return (
    <div
      style={{
        maxWidth: "420px",
        margin: "40px auto",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
        backgroundColor: bgColor,
        color: textColor,
        fontFamily: "Vazir, sans-serif",
        textAlign: "center",
      }}
    >
      {Icon}

      <h2 style={{ marginTop: "15px", marginBottom: "10px" }}>{title}</h2>

      <p style={{ marginBottom: "20px", fontWeight: "600" }}>{message}</p>

      {/* باکس کارت به کارت بالای کد پیگیری */}
      {method === "card-transfer" && (
        <div
          style={{
            backgroundColor: "#e2e3ff",
            borderRadius: "8px",
            padding: "15px",
            fontSize: "0.95rem",
            lineHeight: "1.5",
            textAlign: "right",
            direction: "rtl",
            boxShadow: "inset 0 0 10px rgba(0,0,0,0.05)",
            marginBottom: "15px",
            fontWeight: "600",
          }}
        >
          <p>
            <strong>شماره کارت:</strong> {cardNumber}
          </p>
          <p>
            <strong>نام شرکت:</strong> {cardCompany}
          </p>
        </div>
      )}

      <div
        style={{
          backgroundColor: boxColor,
          borderRadius: "8px",
          padding: "15px",
          fontSize: "0.95rem",
          lineHeight: "1.5",
          textAlign: "right",
          direction: "rtl",
          boxShadow: "inset 0 0 10px rgba(0,0,0,0.05)",
          marginBottom: "20px",
        }}
      >
        <p>
          <strong>تاریخ پرداخت:</strong> {date}
        </p>
        <p>
          <strong>کد پیگیری:</strong> {t_num}
        </p>
      </div>

      <button
        style={{
          backgroundColor: buttonColor,
          color: "white",
          border: "none",
          padding: "12px 25px",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: "700",
          fontSize: "1rem",
        }}
        onClick={() => router.push("/")}
      >
        بازگشت به صفحه اصلی
      </button>
    </div>
  );
};

export default PaymentResult;
