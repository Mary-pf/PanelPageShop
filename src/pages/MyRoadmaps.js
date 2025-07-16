"use client";

import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";
import Link from "next/link";
import { TbArrowBackUpDouble } from "react-icons/tb";
import "@/components/cognitiveMap.css";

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

  useEffect(() => {
    if (tests.length === 0) {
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
  }, [tests, router]);

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getStatusButton = (test) => {
    if (test.status === "انجام‌شده") {
      return (
        <Link
          href={`/report/${test.id}`}
          className="btn btn-success btn-sm"
          style={{ width: "100px" }}
        >
          مشاهده گزارش
        </Link>
      );
    } else if (test.status === "در انتظار") {
      return (
        <Link
          href={'/roadmap'}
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
    <div className="container py-4" dir="rtl">
      <div
        className="mb-4 px-4 py-3 rounded-4 shadow-sm text-center d-flex justify-content-center mx-auto"
        style={{
          background: "#f1f5f9",
          borderLeft: `5px solid #52796f`,
          borderRight: `5px solid #2c3e50`,
          transition: "all 0.3s ease",
          display: "inline-block",
          textAlign: "center",
          width: "30vw",
        }}
      >
        <h4
          className="fw-bold mb-0"
          style={{
            color: "#52796f",
            textShadow: `1px 1px 2px #52796f`,
          }}
        >
          نقشه‌های شناختی من
        </h4>
      </div>

      <div className="row g-3">
        {tests.map((test) => {
          const isFlipped = flippedCards[test.id] || false;
          return (
            <div key={test.id} className="col-md-6 col-lg-4">
              <div className="flip-card-container">
                <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                  <div
                    className="card h-100 shadow-sm rounded-3 d-flex flex-row"
                    style={{ minHeight: "180px" }}
                  >
                    <img
                      src={test.image}
                      alt={test.title}
                      className="img-fluid rounded-circle me-4 align-self-center"
                      style={{
                        width: "100px",
                        height: "100px",
                        objectFit: "cover",
                      }}
                    />
                    <div className="card-body d-flex flex-column justify-content-between">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h5 className="fs-6 mb-1">{test.title}</h5>
                          <p className="card-text small mb-1 text-secondary">
                            {test.description}
                          </p>
                        </div>
                        <button
                          className="btn btn-sm btn-light ms-1 mt-1"
                          style={{
                            borderRadius: "12px",
                            color: "#f39c12",
                            fontWeight: "bold",
                            fontSize: "0.8rem",
                            minWidth: "60px",
                          }}
                          onClick={() => toggleFlip(test.id)}
                        >
                          راهنما
                        </button>
                      </div>
                      <div className="small text-muted">
                        وضعیت: {test.status} | پیامک:{" "}
                        {test.smsStatus || "نامشخص"}
                      </div>
                      <div className="small text-muted">
                        انقضا: {test.expireDate || "--"} | انجام:{" "}
                        {test.doneDate || "--"}
                      </div>
                      <div className="d-flex justify-content-end mt-2">
                        {getStatusButton(test)}
                      </div>
                    </div>
                  </div>

                  <div className="flip-card-back bg-back text-white p-4 rounded">
                    <p className="mb-3" style={{ fontSize: "13px" }}>
                      <strong>{test.desc || "توضیحات وجود ندارد."}</strong>
                    </p>
                    <Link
                      href={`/tests/${test.slug}`}
                      className="btn btn-light btn-sm"
                    >
                      معرفی آزمون
                    </Link>
                    <button
                      className="btn btn-sm mt-2 btn-outline-light"
                      onClick={() => toggleFlip(test.id)}
                      aria-label="بازگشت به صفحه اصلی کارت"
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
  );
};

export default MyRoadmaps;
