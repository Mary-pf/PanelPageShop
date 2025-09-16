"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useCart } from "@/context/CartContext";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import CartControls from "./CartControls";
import { TbArrowBackUpDouble } from "react-icons/tb";
import { useGlobalUI } from "@/context/GlobalUIContext";

// تبدیل اعداد به فارسی
const toPersianDigits = (num) =>
  num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

// توضیحات استاتیک پشت کارت
const staticDescriptions = {
  "مسیرشناس (استعدادیابی)":
    "این نقشه برای کشف استعدادهای ذاتی و مسیرهای مناسب توسعه فردی طراحی شده است.",
  "گام‌های مشترک (تعامل معلم و دانش‌آموز) - بالای ۱۳ سال":
    "این نقشه به بهبود تعامل معلم و دانش‌آموز کمک می‌کند و توانمندی‌ها را شناسایی می‌کند.",
  "گام‌های مشترک (تعامل معلم و دانش‌آموز) - کوچکتر از ۱۳ سال":
    "نسخه کودکانه برای شناخت توانمندی‌ها و نیازهای آموزشی کودکان.",
  "راز فرزندان (تعامل والدین و فرزند) - بالای ۱۶ سال":
    "این نقشه به والدین کمک می‌کند ارتباط مؤثر و شناخت بهتری از فرزند داشته باشند.",
  "نخبگان فردا (گزینش مدارس - دبستان)":
    "ابزاری برای ارزیابی هوش و مهارت‌های روان‌شناختی کودکان در دبستان.",
  "نخبگان فردا (گزینش مدارس - متوسطه اول)":
    "ابزاری دقیق برای شناسایی استعدادهای دانش‌آموزان متوسطه اول.",
  "نخبگان فردا (گزینش مدارس - متوسطه دوم)":
    "ابزاری پیشرفته برای انتخاب مسیر تحصیلی مناسب دانش‌آموزان متوسطه دوم.",
  "مسیر شناخت":
    "به دانش‌آموزان دهم تا دوازدهم کمک می‌کند استعداد و علایق‌شان را بشناسند.",
  "آینه خانواده":
    "این نقشه به بهبود روابط و افزایش تفاهم و صمیمیت در خانواده‌ها کمک می‌کند.",
  "شروع آگاهانه": "به زوج‌ها کمک می‌کند با آمادگی کامل وارد فرزندآوری شوند.",
  "مسیر شناخت - مسیر طلایی کنکور":
    "کمک می‌کند با تحلیل استعدادها و علایق، رشته مناسب را انتخاب کنند.",
  "ستاره‌های سازمان":
    "به سازمان‌ها کمک می‌کند بهترین نیروها را با ارزیابی علمی انتخاب و جذب کنند.",
  "همسفر زندگی": "راهنمای پیش از ازدواج برای ساختن رابطه‌ای مستحکم و آگاهانه.",
  "سفر به دنیای والدین":
    "به کودکان کمک می‌کند والدین‌شان را بهتر بفهمند و ارتباط بهتری داشته باشند.",
  "سفر به دنیای عشق":
    "کمک می‌کند روابط عاشقانه را بهتر بفهمید و اعتماد و تفاهم را افزایش دهید.",
};

// عکس‌های استاتیک پیش‌فرض بر اساس عنوان (title)
const staticImages = {
  "نقشه شناخت مسیرشناس (استعدادیابی)": "/images/TALENT.png",
  "نقشه شناخت آینده‌پژوه (چشم‌انداز)": "/images/static_vision.png",
  "نقشه شناخت خودآگاه (ویژگی‌های فردی)": "/images/static_self.png",
};

const staticSlugs = {
  "نقشه شناخت مسیر طلایی (شخصیت‌شناسی شغلی)": "job-personality",
  "نقشه شناخت گام‌های مشترک (معلم و دانش آموز - بالای ۱۳ سال)":
    "teacher-student-13plus",
  "نقشه شناخت گام‌های مشترک (معلم و دانش آموز - ۷ تا ۱۲ سال)":
    "teacher-student-under13",
  "نقشه شناخت نخبگان فردا (گزینش فردا - متوسطه دوم)": "school-entrance-high",
  "نقشه شناخت نخبگان فردا (گزینش مدارس - متوسطه اول)": "school-entrance-middle",
  "نقشه شناخت نخبگان فردا (گزینش مدارس - دبستان)": "school-entrance-primary",
  "نقشه شناخت نخبگان فردا (گزینش مدارس) - پیش دبستانی": "school-entrance-0",
  "نقشه شناخت راز فرزندان (تعامل والدین و فرزند) - بالای ۱۶ سال":
    "parent-child-16plus",
  "نقشه شناخت مسیرشناس (استعدادیابی)": "talent",
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const RoadmapPage = () => {
  const { cartItems } = useCart();
  const { showLoader, hideLoader, showToast } = useGlobalUI();
  const router = useRouter();

  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [flippedCards, setFlippedCards] = useState({});

  // دریافت نقشه‌ها
  const didFetch = useRef(false);

  useEffect(() => {
    if (didFetch.current) return; // اگر قبلاً fetch شده، دیگر اجرا نشود
    didFetch.current = true;

    const fetchRoadmaps = async () => {
      setLoading(true);
      showLoader("در حال دریافت نقشه‌ها...");
      try {
        const token = localStorage.getItem("loginToken");
        const res = await axios.get(`${API_BASE}/public/products/`, {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });

        const data = Array.isArray(res.data?.products?.roadmaps)
          ? res.data.products.roadmaps
          : [];

        setRoadmaps(
          data.map((item) => {
            const slug = staticSlugs[item.title];
            if (!slug) console.warn("Missing slug for title:", item.title);
            return {
              id: item.id,
              handler: item.handler,
              handler_data: item.handler_data,
              title: item.title,
              description: item.description,
              price: item.price,
              image: item.image || "",
              category: item.category || [],
              slug: slug || "default-slug",
            };
          }),
        );

        showToast("نقشه‌های شناخت با موفقیت بارگذاری شدند", "success");
      } catch (error) {
        console.error("Error fetching roadmaps:", error);
        showToast("خطا در دریافت نقشه‌ها", "danger");
      } finally {
        hideLoader();
        setLoading(false);
      }
    };

    fetchRoadmaps();
  }, [showLoader, hideLoader, showToast]);

  const getQuantity = (id) => {
    const found = cartItems.find((i) => i.id === id);
    return found ? found.quantity : 0;
  };

  const handleNavigate = (slug) => {
    showLoader("در حال بارگذاری...");
    const url = `https://braintest.ir/tests/${slug}`; // مسیر هوم‌پیج و query param برای مشخص کردن آزمون
    window.location.href = url;
    hideLoader();
  };

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="container my-4" dir="rtl">
      <h2 className="mb-4 text-center">نقشه‌های شناخت</h2>

      {loading ? (
        <p className="text-center">در حال دریافت نقشه‌ها...</p>
      ) : (
        <div className="row g-3">
          {roadmaps.map((item, index) => {
            const isFlipped = flippedCards[item.id] || false;

            const cardBgClass =
              index % 2 === 0 ? "card-bg-light" : "card-bg-dark";

            return (
              <div key={item.id} className="col-12 col-md-6 col-lg-4">
                <div className={`flip-card-container ${cardBgClass}`}>
                  <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                    <div
                      className="card card-e h-100 shadow-sm d-flex flex-row"
                      style={{ minHeight: "190px" }}
                    >
                      {
                        <img
                          loading="lazy"
                          src={
                            `/images/products/${item.id}.png` ||
                            "/images/logo (2).png"
                          }
                          alt={item.title}
                          className="img-fluid rounded-circle me-3 align-self-center"
                          style={{
                            width: 100,
                            height: 100,
                            objectFit: "cover",
                          }}
                        />
                      }
                      <div
                        className="card-body card-w d-flex flex-column justify-content-between"
                        style={{ flex: 1 }}
                      >
                        <div className="d-flex justify-content-between align-items-start">
                          <h5 className="card-title fs-6">{item.title}</h5>
                          <button
                            className="btn btn-sm btn-light ms-1 mt-1"
                            onClick={() => toggleFlip(item.id)}
                            style={{
                              borderRadius: "12px",
                              color: "#f39c12",
                              fontWeight: "bold",
                            }}
                          >
                            راهنما
                          </button>
                        </div>

                        <p className="card-text fw-bold small">
                          قیمت:{" "}
                          {item.price
                            ? toPersianDigits(
                                Number(item.price).toLocaleString(),
                              )
                            : "ناموجود"}{" "}
                          تومان
                        </p>

                        <div
                          className="d-flex align-items-center gap-2 mt-2 justify-content-end"
                          style={{ minHeight: "32px" }}
                        >
                          <CartControls item={item} />
                        </div>
                      </div>
                    </div>

                    <div className="flip-card-back bg-back text-white p-4 rounded d-flex flex-column justify-content-between">
                      <p className="text-sm text-white">
                        {item.description ||
                          "توضیحی برای این نقشه ثبت نشده است."}
                      </p>

                      {/* دکمه‌ها کنار هم */}
                      <div className="d-flex justify-content-between gap-2 mt-2">
                        <button
                          className="btn btn-light btn-sm"
                          style={{ width: "100px" }}
                          onClick={() => handleNavigate(item.slug)}
                        >
                          معرفی نقشه
                        </button>

                        <button
                          className="btn btn-sm"
                          onClick={() => toggleFlip(item.id)}
                          style={{
                            transform: "rotateX(180deg)",
                            transition: "transform 0.6s ease",
                          }}
                        >
                          <TbArrowBackUpDouble size={28} color="#fff" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <style jsx>{`
        .flip-card-container {
          perspective: 1000px;
        }
        .flip-card {
          position: relative;
          width: 100%;
          height: 180px;
          transform-style: preserve-3d;
          transition: transform 0.6s;
          cursor: default;
          border-radius: 0.5rem;
        }
        .card-title {
          white-space: normal !important;
          word-break: break-word;
          overflow-wrap: break-word;
        }

        .flip-card.flipped {
          transform: rotateY(180deg);
        }
        .flip-card > .card {
          backface-visibility: hidden;
          border-radius: 0.5rem;
        }
        .flip-card-back {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          transform: rotateY(180deg);
          border-radius: 0.5rem;
          background-color: #343a40;
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 1rem;
        }
      `}</style>
    </div>
  );
};

export default RoadmapPage;
