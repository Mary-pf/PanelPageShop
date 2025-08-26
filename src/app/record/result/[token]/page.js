"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion, useAnimation } from "framer-motion";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Page() {
  const params = useParams();
  const [htmlContent, setHtmlContent] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const controls = useAnimation();

  const totalTime = 5 * 60 * 1000; // 5 دقیقه

  // تایمر درصدی
  useEffect(() => {
    if (!loading) return;
    setProgress(0);
    let start = Date.now();

    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / totalTime) * 100, 100);
      setProgress(pct);
      if (pct >= 100) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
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

    fetch(`https://api.braintest.ir/v1/roadmap/result/${token}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return res.text();
      })
      .then((html) => setHtmlContent(html))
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

  // حالت لودینگ با گوی موج‌دار
  if (loading) {
    return (
      <div
        className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
        style={{
          background:
            "radial-gradient(circle at center, #111827 0%, #000000 100%)",
          overflow: "hidden",
        }}
      >
        {/* گوی مرکزی */}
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
          {/* متن درصد */}
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center fw-bold fs-3 text-white">
            {Math.floor(progress)}%
          </div>

          {/* موج‌ها */}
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

            {/* موج اول */}
            <motion.rect
              fill="url(#grad1)"
              width="200%"
              height={`${progress}%`}
              y={`${100 - progress}%`}
              animate={{ x: ["0%", "-50%"] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            />

            {/* موج دوم */}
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

        {/* متن پایین */}
        <p className="mt-3 text-white fs-6">در حال آماده‌سازی...</p>
      </div>
    );
  }

  // محتوای اصلی
  if (htmlContent) {
    return (
      <div
        dangerouslySetInnerHTML={{ __html: htmlContent }}
        style={{ direction: "rtl" }}
        className="container my-5 p-4 bg-white rounded shadow"
      />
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
