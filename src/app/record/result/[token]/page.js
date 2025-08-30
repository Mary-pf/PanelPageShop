/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion, useAnimation } from "framer-motion";
import "bootstrap/dist/css/bootstrap.min.css";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
export default function Page() {
  const params = useParams();
  const [htmlContent, setHtmlContent] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0); // درصد بصری
  const controls = useAnimation();

  const totalTime = 5 * 60 * 1000; // 5 دقیقه واقعی

  // شروع واقعی تایمر
  const [startTime, setStartTime] = useState(null);

  // مدیریت درصد بصری سریع‌تر و ادامه بعد از رفرش
  useEffect(() => {
    if (!loading) return;

    let savedStart = localStorage.getItem("progressStartTime");
    if (!savedStart) {
      savedStart = Date.now();
      localStorage.setItem("progressStartTime", savedStart);
    } else {
      savedStart = Number(savedStart);
    }
    setStartTime(savedStart);

    const updateVisualProgress = () => {
      const elapsed = Date.now() - savedStart;
      let pct = Math.min((elapsed / totalTime) * 100, 100);
      pct = pct + (100 - pct) * 0.05; // حرکت سریع‌تر بصری
      pct = Math.min(pct, 100);
      setProgress(pct);
    };

    updateVisualProgress(); // اجرا در شروع
    const interval = setInterval(updateVisualProgress, 100); // هر 0.1 ثانیه

    return () => clearInterval(interval);
  }, [loading]);

  // انیمیشن تکان خوردن گوی
  useEffect(() => {
    if (loading) {
      controls.start({
        rotate: [0, 3, -3, 0],
        transition: { repeat: Infinity, duration: 2, ease: "easeInOut" },
      });
    }
  }, [loading]);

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
        return res.text();
      })
      .then((html) => {
        setHtmlContent(html);
        localStorage.setItem("examHtmlContent", html); // ذخیره برای استفاده بعدی
      })
      .catch(() => setError("خطای شبکه یا دریافت HTML."))
      .finally(() => setLoading(false));
  }, [params]);

  // حالت خطا
  if (error) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-dark text-white">
        <div
          className="p-4 rounded text-center"
          style={{ background: "#1f1f1f" }}
        >
          <h1 className="text-danger mb-3">❌ خطا</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // لودینگ با گوی – فقط وقتی که محتوا آماده نشده
  if (!htmlContent && progress < 100) {
    return (
      <div
        className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center"
        style={{
          background:
            "radial-gradient(circle at center, #111827 0%, #000000 100%)",
          overflow: "hidden",
        }}
      >
        <motion.div
          className="position-relative rounded-circle shadow-lg overflow-hidden"
          style={{
            width: "250px",
            height: "250px",
            boxShadow: "0 0 60px 15px rgba(0, 191, 255, 0.6)",
            backgroundColor: "#111827",
          }}
          animate={controls}
        >
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center fw-bold fs-3 text-white">
            {Math.floor(progress)}%
          </div>
          <svg className="position-absolute top-0 start-0 w-100 h-100">
            <defs>
              <linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#00f5d4" />
                <stop offset="100%" stopColor="#00bbf9" />
              </linearGradient>
              <linearGradient id="grad2" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ff6ec7" />
                <stop offset="100%" stopColor="#ff8e53" />
              </linearGradient>
            </defs>
            <motion.rect
              fill="url(#grad1)"
              width="200%"
              height={`${progress}%`}
              y={`${100 - progress}%`}
              animate={{ x: ["0%", "-50%"] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            />
            <motion.rect
              fill="url(#grad2)"
              width="200%"
              height={`${progress * 0.7}%`}
              y={`${100 - progress * 0.7}%`}
              animate={{ x: ["-50%", "0%"] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              opacity="0.7"
            />
          </svg>
        </motion.div>
        <p className="mt-3 text-white fs-6">در حال آماده‌سازی...</p>
      </div>
    );
  }

  // نمایش محتوای اصلی با استایل حرفه‌ای و متن زیر گوی
  if (htmlContent) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center my-5 px-3">
        <div
          dangerouslySetInnerHTML={{ __html: htmlContent }}
          style={{ direction: "rtl" }}
          className="content-wrapper bg-white rounded-4 shadow p-4 w-100"
        />
        {/* <p className="mt-3 text-center text-success fw-bold fs-5">
          ✅ آزمون آماده است
        </p> */}
        <style jsx>{`
          .content-wrapper {
            max-width: 900px;
            font-family: "IRANSans", "Tahoma", sans-serif;
            line-height: 1.8;
            font-size: 1rem;
            color: #111827;
          }

          .content-wrapper h1,
          .content-wrapper h2,
          .content-wrapper h3 {
            font-weight: bold;
            margin-top: 1.5rem;
            margin-bottom: 1rem;
            color: #0f172a;
          }

          .content-wrapper p {
            margin-bottom: 1rem;
          }

          .content-wrapper a {
            color: #2563eb;
            text-decoration: underline;
          }
          .content-wrapper a:hover {
            color: #1d4ed8;
          }

          .content-wrapper ul,
          .content-wrapper ol {
            padding-right: 1.5rem;
            margin-bottom: 1rem;
          }

          .content-wrapper li {
            margin-bottom: 0.5rem;
          }

          .content-wrapper table {
            width: 100%;
            border-collapse: collapse;
            margin: 1.5rem 0;
          }
          .content-wrapper table,
          .content-wrapper th,
          .content-wrapper td {
            border: 1px solid #ddd;
          }
          .content-wrapper th,
          .content-wrapper td {
            padding: 0.75rem;
            text-align: right;
          }
          .content-wrapper th {
            background: #f9fafb;
          }

          .content-wrapper img {
            max-width: 100%;
            height: auto;
            display: block;
            margin: 1rem auto;
            border-radius: 0.75rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }

          .content-wrapper blockquote {
            border-right: 4px solid #00bbf9;
            padding-right: 1rem;
            margin: 1.5rem 0;
            color: #374151;
            font-style: italic;
            background: #f9fafb;
            border-radius: 0.5rem;
          }
        `}</style>
      </div>
    );
  }

  // حالت پیش‌فرض
  return (
    <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
      <div className="spinner-border text-primary" role="status" />
      <p className="mt-3">در حال بارگذاری محتوا...</p>
    </div>
  );
}
