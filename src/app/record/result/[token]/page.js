/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import Head from "next/head";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import "bootstrap/dist/css/bootstrap.min.css";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function Page() {
  const params = useParams();
  const router = useRouter();
  const [htmlContent, setHtmlContent] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [names, setNames] = useState([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // دریافت داده از API
  useEffect(() => {
    const token = params?.token;
    const authToken =
      typeof window !== "undefined" ? localStorage.getItem("loginToken") : null;

    if (!authToken) {
      setError("احراز هویت انجام نشده است.");
      return;
    }
    if (!token) return;

    setLoading(true);

    // بررسی محتوای کش شده
    const cached = localStorage.getItem("examHtmlContent");
    if (cached) {
      setHtmlContent(cached);
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/roadmap/result/${token}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setHtmlContent(data.html || "");
        setNames(data.names || []);
      })
      .catch((err) => {
        if (err.message.includes("Failed to fetch")) {
          setError("عدم برقراری ارتباط با سرور. اینترنت خود را بررسی کنید.");
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [params]);

  

  if (error) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
        <div
          className="p-4 rounded text-center shadow"
          style={{ background: "#ffe5e5", border: "1px solid #ff7b7b" }}
        >
          <h1 className="text-danger mb-3">❌ خطا</h1>
          <p className="mb-2" style={{ fontSize: "1rem", color: "#611010" }}>
            {error}
          </p>
          <p style={{ fontSize: "0.875rem", color: "#611010" }}>
            اگر این مشکل ادامه داشت، با پشتیبانی تماس بگیرید یا صفحه را دوباره
            بارگذاری کنید.
          </p>
          <button
            className="btn btn-danger mt-2"
            onClick={() => window.location.reload()}
          >
            تلاش دوباره
          </button>
        </div>
      </div>
    );
  }

  if (!isClient || loading || (!htmlContent && !error)) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-3">در حال بارگذاری محتوا...</p>
      </div>
    );
  }

  // نمایش محتوای گزارش
  return (
    <>
      <div
        className="d-flex flex-column justify-content-center align-items-center py-5"
        style={{
          background:
            // "linear-gradient(90deg, #2c3e50 0%, #425a72 48%, #84a98c)",
            "#fff",
          color: "black",
          paddingRight: "60px",
          paddingLeft: "50px",
        }}
      >
        <div className="text-end mb-3">
          <button
            type="button"
            className="btn btn-secondary print-button"
            onClick={() => window.print()}
            style={{ cursor: "pointer" }}
          >
            🖨 چاپ صفحه
          </button>
        </div>

        {names.length > 0 && (
          <div className="text-center mb-4">
            {names.map((name, index) => (
              <h2 key={index} className="mb-2">
                {name}
              </h2>
            ))}
          </div>
        )}

        <div
          className="report-content container"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />

        <div className="text-center mt-5">
          <img
            src="/images/more/sign-rotated.png"
            alt="لوگو"
            style={{ width: "200px", opacity: 0.7 }}
          />
        </div>

        <style>{`
@import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap');

    body {
      font-family: "Vazirmatn", sans-serif;
      line-height: 1.8;
    }

    @media print {
      body {
        font-family: "Vazirmatn", sans-serif !important;
        color: black !important;
      }
      * { color: black !important; }
      .print-button { display: none !important; }
    }

    /* استایل مخصوص محتوای گزارش */
    // .report-content h2,
    .report-content h3,
    .report-content h4,
    .report-content h5,
    .report-content h6 {
      margin-top: 4rem !important; /* فاصله از بالا */
      font-weight: 700;
    }

    .report-content p {
    margin-right: 2rem;
      // text-indent: 2rem;          /* تورفتگی پاراگراف */
      margin-top: 1rem;
      margin-bottom: 1.6rem;
    }
  `}</style>
      </div>
    </>
  );
}
