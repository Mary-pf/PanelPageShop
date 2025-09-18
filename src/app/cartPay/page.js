"use client";

import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { BsExclamationCircle, BsXCircle } from "react-icons/bs";

const PaymentResult = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const t_code = searchParams.get("t_code"); // کد وضعیت
  const t_num = searchParams.get("t_num"); // شماره پیگیری

  let title = "";
  let message = "";
  let bgColor = "";
  let textColor = "";
  let buttonColor = "";
  let Icon = null;

  switch (t_code) {
    case "4":
      title = "مشکل در پرداخت";
      message = "لطفاً این کد پیگیری را برای بررسی به پشتیبانی ارسال کنید.";
      bgColor = "#d1ecf1";
      textColor = "#0c5460";
      buttonColor = "#17a2b8";
      Icon = <BsExclamationCircle size={64} color="#17a2b8" />;
      break;

    default:
      title = "کارت به کارت";
      message =
        "پس از پرداخت کد پبگیری و رسید خود را به شماره واتساپ ارسال نمایید!";
      bgColor = "#d1ecf1";
      textColor = "#0c5460";
      buttonColor = "#17a2b8";
      Icon = <BsExclamationCircle size={64} color="#17a2b8" />;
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

      {/* باکس اطلاعات حساب کاربری */}
      <div
        style={{
          backgroundColor: "#e2e3ff",
          borderRadius: "8px",
          padding: "15px",
          fontSize: "0.95rem",
          lineHeight: "1.6",
          textAlign: "right",
          direction: "rtl",
          marginBottom: "15px",
          fontWeight: "600",
        }}
      >
        <p>
          <strong>نام صاحب حساب:</strong> پیشگان پردازش هوشمند داده
        </p>
        <p>
          <strong>شماره کارت:</strong> 6219 8688 0182 6789
        </p>
        {t_num && (
          <p>
            <strong>شماره پیگیری:</strong> {t_num}
          </p>
        )}
      </div>

      {/* دکمه واتساپ */}
      <a
        href={`https://wa.me/989038995220?text=سلام، شماره پیگیری من: ${t_num}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "inline-block",
          textDecoration: "none",
          backgroundColor: "#25D366",
          color: "white",
          padding: "12px 25px",
          borderRadius: "6px",
          fontWeight: "700",
          fontSize: "1rem",
          marginBottom: "15px",
        }}
      >
        پشتیبانی واتساپ
      </a>

      <br />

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
