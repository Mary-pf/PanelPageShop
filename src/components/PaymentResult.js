"use client";

import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { BsCheckCircle, BsXCircle } from "react-icons/bs";

const PaymentResult = () => {
  const searchParams = useSearchParams();

  // دریافت پارامترها از URL
  const success = searchParams.get("success") === "true";
  const orderId = searchParams.get("orderId") || "نامشخص";
  const amount = Number(searchParams.get("amount")) || 0;
  const date = searchParams.get("date") || new Date().toLocaleString("fa-IR");
  const message = searchParams.get("message") || (success ? "پرداخت شما با موفقیت انجام شد." : "پرداخت ناموفق بود.");

  // بازگشت به صفحه اصلی
  const router = useRouter();

  return (
    <div
      className="payment-result-container"
      style={{
        maxWidth: "400px",
        margin: "40px auto",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
        backgroundColor: success ? "#d4edda" : "#f8d7da",
        color: success ? "#155724" : "#721c24",
        fontFamily: "Vazir, sans-serif",
        textAlign: "center",
      }}
    >
      {success ? (
        <BsCheckCircle size={64} color="#28a745" />
      ) : (
        <BsXCircle size={64} color="#dc3545" />
      )}

      <h2 style={{ marginTop: "15px", marginBottom: "10px" }}>
        {success ? "پرداخت موفقیت‌آمیز بود" : "پرداخت ناموفق بود"}
      </h2>

      <p style={{ marginBottom: "20px", fontWeight: "600" }}>{message}</p>

      <div
        style={{
          backgroundColor: success ? "#c3e6cb" : "#f5c6cb",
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
          <strong>شماره سفارش:</strong> {orderId}
        </p>
        <p>
          <strong>مبلغ پرداخت شده:</strong> {amount.toLocaleString()} تومان
        </p>
        <p>
          <strong>تاریخ پرداخت:</strong> {date}
        </p>
      </div>

      <button
        style={{
          backgroundColor: success ? "#28a745" : "#dc3545",
          color: "white",
          border: "none",
          padding: "12px 25px",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: "700",
          fontSize: "1rem",
        }}
        onClick={() => {
          router.push("/");
        }}
      >
        بازگشت به صفحه اصلی
      </button>
    </div>
  );
};

export default PaymentResult;
