"use client";

import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";
import Link from "next/link";
import { TbArrowBackUpDouble } from "react-icons/tb";
import "@/components/cognitiveMap.css";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const toPersianDigits = (num) =>
  num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const staticTests = [
  {
    id: "1",
    slug: "test1",
    title: "آزمون هوش کلامی",
    description: "این آزمون توانایی‌های کلامی شما را می‌سنجد.",
    price: 120000,
    image: "/assets/dash/IVA2.png",
    desc: "این آزمون توانایی‌های کلامی شما را به صورت دقیق می‌سنجد.",
    status: "در انتظار",
    smsStatus: "ارسال‌شده",
    expireDate: "۱۴۰۳/۰۵/۲۰",
    doneDate: "۱۴۰۳/۰۵/۱۸ - ۱۰:۳۰",
  },
  {
    id: "2",
    slug: "test2",
    title: "آزمون نئو",
    description: "بررسی ویژگی‌های شخصیتی با مدل پنج‌عاملی",
    price: 150000,
    image: "/assets/dash/NEO.png",
    desc: "شامل پنج بعد اصلی شخصیت با گزارش تحلیلی",
    status: "انجام‌شده",
    smsStatus: "دریافت‌شده",
    expireDate: "۱۴۰۳/۰۵/۲۵",
    doneDate: "۱۴۰۳/۰۵/۱۹ - ۱۶:۴۵",
  },
  {
    id: "3",
    slug: "test3",
    title: "آزمون گاردنر",
    description: "سنجش هوش‌های چندگانه",
    price: 90000,
    image: "/assets/dash/GARDNER.png",
    desc: "شامل بررسی هوش کلامی، فضایی، موسیقایی و ...",
    status: "منقضی شده",
    smsStatus: "نامشخص",
    expireDate: "۱۴۰۳/۰۵/۱۵",
  },
];

const MyRoadmaps = () => {
  const router = useRouter();
  const { hideLoader } = useLoading();

  const [tests, setTests] = useState([]);
  const [flippedCards, setFlippedCards] = useState({});

  useEffect(() => {
    hideLoader();
    setTests(staticTests);
  }, []);

  // useEffect(() => {
  //   if (tests.length === 0) {
  //     Swal.fire({
  //       icon: "warning",
  //       title: "!هیچ نقشه شناختی خریداری نشده",
  //       text: "برای مشاهده نقشه شناخت‌ها کلیک کنید",
  //       confirmButtonText: "خرید نقشه شناخت",
  //       showCancelButton: true,
  //       cancelButtonText: "برگشت",
  //       reverseButtons: true,
  //       width: "390px",
  //     }).then(({ isConfirmed }) => {
  //       if (isConfirmed) router.push("/shop");
  //     });
  //   }
  // }, [tests, router]);


  useEffect(() => {
  const hasRealTests = staticTests.some(test => test.status || test.doneDate);

  if (!hasRealTests) {
    Swal.fire({
      icon: "warning",
      title: "!هیچ نقشه شناختی خریداری نشده",
      text: "برای مشاهده نقشه شناخت‌ها کلیک کنید",
      confirmButtonText: "خرید نقشه شناخت",
      showCancelButton: true,
      cancelButtonText: "برگشت",
      reverseButtons: true,
      width: "390px",
    }).then(({ isConfirmed }) => {
      if (isConfirmed) router.push("/shop");
    });
  }
}, []);

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getStatusButton = (test) => {
    if (test.status === "انجام‌شده") {
      return (
        <Link
  href={`/report/${test.id}`}
  className="btn btn-success btn-sm px-3"
  style={{
    minWidth: "100px",
    whiteSpace: "nowrap",
  }}
>
  مشاهده گزارش
</Link>

      );
    } else if (test.status === "در انتظار") {
      return (
       <Link
  href={{
    pathname: "/roadmap",
    query: { title: test.title },
  }}
  target="_blank"
  rel="noopener noreferrer"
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

  return (
    <DashboardLayout>

    <div className="container py-4" dir="rtl">
      <div
        className="mb-4 px-4 py-3 rounded-4 text-center d-flex justify-content-center mx-auto"
        style={{
          transition: "all 0.3s ease",
          display: "inline-block",
          textAlign: "center",
          width: "30vw",
          
          boxShadow: "inset -4px 2px 38px 18px rgba(248, 248, 250, 1)",
          
        }}
      >
        <h4
          className="fw-bold mb-0"
          style={{
            color: "#2c3e50",
          }}
          >
          نقشه شناخت‌های من
        </h4>
      </div>

      <div className="row g-3">
        {tests.map((test) => {
          const isFlipped = flippedCards[test.id] || false;
          return (
            <div key={test.id || test.slug} className="col-md-6 col-lg-4">
{/* <div key={test.id || test.slug || Math.random()} className="col-md-6 col-lg-4"> */}
              <div className="flip-card-container">
                <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                  {/* جلو کارت */}
                  <div
  className="card h-100 shadow-sm rounded-3 d-flex flex-row flip-card-front"
  style={{
    minHeight: "180px",
    background: "rgba(255, 255, 255, 0.25)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    boxShadow: "inset -4px 2px 55px 18px rgba(248, 248, 250, 1)",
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
                          <p className="card-text small mb-2 text-muted">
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

export default MyRoadmaps;
