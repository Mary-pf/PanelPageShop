"use client";

import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { useLoading } from "@/context/LoadingContext";
import { TbArrowBackUpDouble } from "react-icons/tb";
import "@/components/cognitiveMap.css";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const STATIC_TOKEN = "ee8467ce-0193-451e-af71-a2d6dbee05e6";
       const token = 'ee8467ce-0193-451e-af71-a2d6dbee05e6'; // یا از API بگیر

// const staticTests = [
//   {
//     id: "1",
//     slug: "test1",
//     title: "آزمون هوش کلامی",
//     description: "این آزمون توانایی‌های کلامی شما را می‌سنجد.",
//     price: 120000,
//     image: "/assets/dash/IVA2.png",
//     desc: "این آزمون توانایی‌های کلامی شما را به صورت دقیق می‌سنجد.",
//     status: "در انتظار",
//     smsStatus: "...",
//     expireDate: "۱۴۰۳/۰۵/۲۰",
//     doneDate: "۱۴۰۳/۰۵/۱۸ - ۱۰:۳۰",
//   },
//   {
//     id: "2",
//     slug: "test2",
//     title: "آزمون نئو",
//     description: "بررسی ویژگی‌های شخصیتی با مدل پنج‌عاملی",
//     price: 150000,
//     image: "/assets/dash/NEO.png",
//     desc: "شامل پنج بعد اصلی شخصیت با گزارش تحلیلی",
//     status: "انجام‌شده",
//     smsStatus: " ... ",
//     expireDate: "۱۴۰۳/۰۵/۲۵",
//     doneDate: "۱۴۰۳/۰۵/۱۹ - ۱۶:۴۵",
//   },
//   {
//     id: "3",
//     slug: "test3",
//     title: "آزمون گاردنر",
//     description: "سنجش هوش‌های چندگانه",
//     price: 90000,
//     image: "/assets/dash/GARDNER.png",
//     desc: "شامل بررسی هوش کلامی، فضایی، موسیقایی و ...",
//     status: "پایان اشتراک",
//     smsStatus: "...",
//     expireDate: "۱۴۰۳/۰۵/۱۵",
//   },
// ];

const MyCourses = () => {
  const router = useRouter();
  const [boughtTests, setBoughtTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flippedCards, setFlippedCards] = useState({});
  const { showLoader, hideLoader } = useLoading();

  useEffect(() => {
    const fetchBoughtTests = async () => {
  try {
    const token = localStorage.getItem("loginToken");
    if (!token) {
      await Swal.fire({
        icon: "info",
        title: "وارد نشده‌اید",
        text: "برای مشاهده آزمون‌های خریداری‌شده، ابتدا وارد شوید.",
        confirmButtonText: "ورود",
      });
      router.push("/login");
      return;
    }

    const response = await axios.get("https://api.braintest.ir/v1/record/", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const records = response.data?.results?.records || [];
    if (records.length === 0) {
      const result = await Swal.fire({
        icon: "warning",
        title: "هیچ آزمونی خریداری نشده",
        text: "برای مشاهده آزمون‌ها، ابتدا آزمونی خریداری کنید.",
        confirmButtonText: "رفتن به فروشگاه",
        showCancelButton: true,
        cancelButtonText: "برگشت",
        reverseButtons: true,
        width: 390,
      });
      if (result.isConfirmed) router.push("/shop");
    }

const statusTextMap = {
  0: "عدم اشتراک",
  1: "تمام شده",
  2: "آماده انجام",
};

const mappedTests = records.map((record) => {
  const statusCode = record.status;

  const statusText = statusTextMap[statusCode] || "نامشخص";

  return {
    id: record.test?.id || record.token,
    token: record.token,
    slug: record.test?.id?.toLowerCase(),
    title: `آزمون ${record.test?.id}`,
    description: `وضعیت: ${statusText}`,
    price: 0,
    image: `/assets/dash/${record.test?.id}.png`,
    desc: `مناسب برای سنین ${record.test?.min_age} به بالا`,
    status: statusText, // 👈 این مقدار نهایی فارسی‌شده
    smsStatus: record.sms ? "ارسال شده" : "...",
    doneDate: record.submit_on
      ? new Date(record.submit_on).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" })
      : null,
    expireDate: null,
  };
});



    setBoughtTests(mappedTests);
  } catch (error) {

    console.error("خطا در دریافت آزمون‌ها:", error);
if (error.response) {
  console.log("response data:", error.response.data);
  console.log("status:", error.response.status);
  console.log("headers:", error.response.headers);
} else if (error.request) {
  console.log("no response received:", error.request);
} else {
  console.log("Error setting up request:", error.message);
}
    setBoughtTests(staticTests); // fallback
  } finally {
    setLoading(false);
    hideLoader();
  }
};




    fetchBoughtTests();
  }, [router]);

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getStatusButton = (test) => {
  if (test.status === "تمام شده") {
    return (
      <Link
        href={`/quiz/result/${test.token}`} // ✅ دقت: استفاده از token درست برای هر آزمون
        className="btn btn-success btn-sm text-light"
        style={{ width: "100px" }}
      >
        مشاهده گزارش
      </Link>
    );
  } else if (test.status === "آماده انجام") {
    return (
      <Link
        href={`/quiz/start/${test.token}`} // 🔄 مسیر شروع آزمون رو تنظیم کن
        className="btn btn-dark btn-sm text-light"
        style={{ width: "100px" }}
      >
        شروع آزمون
      </Link>
    );
  } else {
    return (
      <button
        className="btn btn-danger btn-sm"
        disabled
        style={{ width: "100px" }}
      >
        پایان اشتراک
      </button>
    );
  }
};


  if (loading) return <p className="text-center mt-5">در حال بارگذاری آزمون‌ها ...</p>;

  return (
    <DashboardLayout>

    <div className="container py-4" dir="rtl">
      <div
        className="mb-4 px-4 py-3 rounded-4 text-center d-flex justify-content-center mx-auto w-25"
        style={{
          transition: "all 0.3s ease",
          display: "inline-block",
          textAlign: "center",
          width: "30vw",
          boxShadow: "inset -4px 2px 55px 18px rgba(224, 224, 229, 1)",
        }}
      >
        <h4
          className="fw-bold mb-0"
          style={{
            color: "#2c3e50",
          }}
          >
          آزمون‌های من
        </h4>
      </div>

      <div className="row g-3">
        {boughtTests.map((test, index) => {
          const key = test.token || `${test.id}-${index}`;
          const isFlipped = flippedCards[test.id] || false;
          
          return (
                        // <div key={test.id || test.slug} className="col-md-6 col-lg-4">
                        <div key={key} className="col-md-6 col-lg-4">
{/* <div key={test.id || test.slug || Math.random()} className="col-md-6 col-lg-4"> */}
              <div className="flip-card-container">
                <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                  {/* جلو کارت */}
                  <div
  className="card h-100 rounded-3 d-flex flex-row flip-card-front"
  style={{
    minHeight: "180px",
    background: "rgba(255, 255, 255, 0.25)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
  }}
>

                    {test.image && (
                      <img
                        src={test.image}
                        alt={test.title}
                        className="img-fluid rounded-circle me-4 align-self-center"
                        style={{
                          width: "100px",
                          height: "100px",
                          objectFit: "cover",
                        }}
                        loading="lazy"
                        />
                    )}
                    <div className="card-body d-flex flex-column justify-content-between">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h5 className="card-title fs-6 mb-1">{test.title}</h5>
                          <p className="card-text small mb-2 text-secondary">
                            {test.description}
                          </p>
                        </div>
                        <button
                          className="btn btn-sm btn-light ms-1 mt-1"
                          style={{
                            borderRadius: "12px",
                            color: "#f39c12",
                            fontWeight: "bold",
                            minWidth: "60px",
                            padding: "0.25rem 0.5rem",
                            fontSize: "0.8rem",
                            whiteSpace: "nowrap",
                          }}
                          onClick={() => toggleFlip(test.id)}
                        >
                          راهنما
                        </button>
                      </div>

                      <div className="mb-2">
                        <p className="mb-1 small">
                          <strong>وضعیت آزمون: </strong>
                          <span
                            className={`badge rounded-pill ${
                              test.status === "انجام‌شده"
                              ? "bg-success"
                              : test.status === "در انتظار"
                              ? "bg-warning text-dark"
                              : "bg-secondary"
                            }`}
                          >
                            {test.status}
                          </span>
                        </p>
                        <p className="mb-1 small">
                          <strong>وضعیت پیامک: </strong>
                          <span className="badge bg-white text-dark">
                            {test.smsStatus || "نامشخص"}
                          </span>
                        </p>
                        {test.doneDate && (
                          <p className="mb-1 small">
                            <strong>تاریخ انجام: </strong>
                            {test.doneDate}
                          </p>
                        )}
                        {test.expireDate && (
                          <p className="mb-1 small">
                            <strong>تاریخ انقضا: </strong>
                            {test.expireDate}
                          </p>
                        )}
                      </div>

                      <div className="d-flex align-items-center gap-2 mt-2 justify-content-end">
                        {getStatusButton(test)}
                      </div>
                    </div>
                  </div>

                  {/* پشت کارت */}
<div
  className="flip-card-back p-4 rounded text-white"
  style={{
    background: "rgba(82, 121, 111, 0.35)", // ⬅️ همون رنگ قبلی با شفافیت
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
  }}
>


                    <p className="mb-3" style={{ fontSize: "13px" }}>
                      <strong>{test.desc ?? "توضیحات وجود ندارد."}</strong>
                    </p>

                    <Link href={`/tests/${test.slug}`} className="btn btn-light btn-sm">
                      معرفی آزمون
                    </Link>

                    <button
                      className="btn btn-sm mt-2 btn-outline-light"
                      onClick={() => toggleFlip(test.id)}
                      >
                      <TbArrowBackUpDouble size={24} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
          </DashboardLayout>
  );
};

export default MyCourses;