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
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <style>{`
          body { font-family: "Vazirmatn", sans-serif; }
          @media print {
            body { font-family: "Vazirmatn", sans-serif !important; color: black !important; }
            * { color: black !important; }
            .print-button { display: none !important; }
          }
        `}</style>
      </Head>

      <div
        className="d-flex flex-column justify-content-center align-items-center py-5"
        style={{
          background:
            "linear-gradient(90deg, #2c3e50 0%, #425a72 48%, #84a98c)",
          color: "white",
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
              <h2 key={index} className="mb-2">{name}</h2>
            ))}
          </div>
        )}

        <div className="article-wrapper">
          <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
        </div>
      </div>
    </>
  );
}
