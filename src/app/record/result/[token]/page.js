/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import Head from "next/head";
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
  const [progress, setProgress] = useState(0);
  const controls = useAnimation();
  const [names, setNames] = useState([]);
  const totalTime = 5 * 60 * 1000; // 5 دقیقه واقعی

  // شروع واقعی تایمر
  const [startTime, setStartTime] = useState(null);
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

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
      pct = pct + (100 - pct) * 0.05;
      pct = Math.min(pct, 100);
      setProgress(pct);
    };

    updateVisualProgress();
    const interval = setInterval(updateVisualProgress, 100);

    return () => clearInterval(interval);
  }, [loading]);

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
        return res.json();
      })
      .then((data) => {
        let content = data.html;

        setHtmlContent(content);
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
          animate={{
            rotate: [0, 3, -3, 0],
            transition: { repeat: Infinity, duration: 2, ease: "easeInOut" },
          }}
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
      <>
      <Head>
  <link
    href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap"
    rel="stylesheet"
  />
  <style>{`
    body {
      font-family: "Vazirmatn", sans-serif;
    }
    @media print {
      body {
        font-family: "Vazirmatn", sans-serif !important;
        color: black !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      * {
        color: black !important;
      }
      .print-button {
        display: none !important;
      }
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
        <div
          className="text-end mb-3"
          style={{ position: "relative", zIndex: 9999 }}
        >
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

        <div className="article-wrapper">
          <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
          <style jsx>{`
            @media print {
              body {
                font-family: "Vazirmatn", sans-serif !important;
                color: black !important;
                }
              * {
                color: black !important;
              }
              .print-button {
                display: none !important;
              }
            }
            .article-wrapper::before {
              content: "";
              position: absolute;
              top: 0;
              right: 0;
              bottom: 0;
              left: 0;
              background: url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80")
                center/cover no-repeat;
              opacity: 0.15;
              z-index: 0;
            }

            .article-wrapper > * {
              position: relative;
              z-index: 1;
            }

            /* تیترها با گرادیانت و افکت نرم */
            .article-wrapper h1,
            .article-wrapper h2,
            .article-wrapper h3 {
              font-weight: 900;
              margin-top: 3rem;
              margin-bottom: 1.5rem;
              line-height: 1.3;
              text-align: center;
              text-shadow: 1px 1px 5px rgba(0, 0, 0, 0.1);
              transition:
              transform 0.3s ease,
              text-shadow 0.3s ease;
              }
              
              .article-wrapper h1:hover {
                transform: scale(1.02);
              text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.15);
            }

            .article-wrapper h1 {
              font-size: 2.8rem;
              background: linear-gradient(90deg, #ff9a9e, #fad0c4);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            }

            .article-wrapper h2 {
              font-size: 2.2rem;
              background: linear-gradient(90deg, #4f46e5, #3b82f6);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            }

            .article-wrapper h3 {
              font-size: 1.8rem;
              background: linear-gradient(90deg, #06b6d4, #14b8a6);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            }

            /* پاراگراف‌ها */
            .article-wrapper p {
              margin-bottom: 1.8rem;
              font-size: 1.15rem;
              color: #1f2937;
              line-height: 2.2;
              text-align: justify;
              transition: color 0.3s ease;
            }

            .article-wrapper p:hover {
              color: #111827;
            }

            /* لینک‌ها */
            .article-wrapper a {
              color: #2563eb;
              font-weight: 600;
              text-decoration: none;
              transition: all 0.3s ease;
            }

            .article-wrapper a:hover {
              color: #1d4ed8;
              transform: translateY(-2px);
            }

            /* لیست‌ها */
            .article-wrapper ul,
            .article-wrapper ol {
              padding-right: 2rem;
              margin-bottom: 1.5rem;
            }

            .article-wrapper li {
              margin-bottom: 0.8rem;
              padding: 0.4rem 0.8rem;
              border-radius: 0.5rem;
              background: #f0f9ff;
              color: #1e3a8a;
              transition:
                all 0.3s ease,
                transform 0.2s ease;
            }

            .article-wrapper li:hover {
              background: #dbeafe;
              transform: translateX(3px);
            }

            /* بلوک‌کووت */
            .article-wrapper blockquote {
              border-right: 5px solid #22c55e;
              padding: 1rem 1.5rem;
              margin: 2rem 0;
              font-style: italic;
              background: #f0fdf4;
              border-radius: 1rem;
              color: #065f46;
              box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
              transition: transform 0.3s ease;
            }
            
            .article-wrapper blockquote:hover {
              transform: translateX(-5px);
            }

            /* جدول‌ها */
            .article-wrapper table {
              width: 100%;
              border-collapse: collapse;
              margin: 2rem 0;
              box-shadow: 0 10px 20px rgba(0, 0, 0, 0.05);
              border-radius: 1rem;
              overflow: hidden;
            }

            .article-wrapper th,
            .article-wrapper td {
              border: 1px solid #e5e7eb;
              padding: 1rem;
              text-align: center;
            }

            .article-wrapper th {
              background: #e0f2fe;
              color: #0c4a6e;
              font-weight: 700;
            }

            /* تصاویر */
            .article-wrapper img {
              max-width: 100%;
              height: auto;
              display: block;
              margin: 2rem auto;
              border-radius: 1rem;
              box-shadow: 0 15px 40px rgba(0, 0, 0, 0.08);
              transition:
              transform 0.3s ease,
              filter 0.3s ease;
            }

            .article-wrapper img:hover {
              transform: scale(1.02);
              filter: brightness(1.05);
            }

            /* کد و pre */
            .article-wrapper code {
              background: #f3f4f6;
              padding: 0.3rem 0.5rem;
              border-radius: 0.4rem;
              font-family: monospace;
              color: #d946ef;
              }

              .article-wrapper pre {
                background: #1e293b;
                color: #f1f5f9;
                padding: 1.2rem;
                border-radius: 0.8rem;
                overflow-x: auto;
                font-family: monospace;
              margin-bottom: 1.5rem;
              box-shadow: inset 0 5px 10px rgba(0, 0, 0, 0.1);
            }

            .article-wrapper hr {
              border: 0;
              height: 2px;
              background: #cbd5e1;
              margin: 3rem 0;
              }
              
              @media (max-width: 768px) {
                .article-wrapper {
                padding: 2rem 1rem;
              }

              .article-wrapper h1 {
                font-size: 2.2rem;
              }
              .article-wrapper h2 {
                font-size: 1.8rem;
              }
              .article-wrapper h3 {
                font-size: 1.4rem;
              }
              .article-wrapper p {
                font-size: 1.05rem;
                line-height: 1.9;
              }
            }
          `}</style>
        </div>
      </div>
                </>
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
