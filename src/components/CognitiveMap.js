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
  "نقشه شناخت مسیرشناس (استعدادیابی)":
    "این نقشه برای کشف استعدادهای ذاتی و مسیرهای مناسب توسعه فردی طراحی شده است.",
  "نقشه شناخت آینده‌پژوه (چشم‌انداز)":
    "این نقشه به شما کمک می‌کند تصویر واضحی از آینده زندگی و مسیر شغلی‌تان ترسیم کنید.",
  "نقشه شناخت خودآگاه (ویژگی‌های فردی)":
    "این نقشه برای شناخت بهتر از ویژگی‌های روان‌شناختی و رفتاری خودتان است.",
};

// عکس‌های استاتیک پیش‌فرض بر اساس عنوان (title)
const staticImages = {
  "نقشه شناخت مسیرشناس (استعدادیابی)": "/images/TALENT.png",
  "نقشه شناخت آینده‌پژوه (چشم‌انداز)": "/images/static_vision.png",
  "نقشه شناخت خودآگاه (ویژگی‌های فردی)": "/images/static_self.png",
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
        data.map((item) => ({
          id: item.id,
          handler: item.handler,
          handler_data: item.handler_data,
          title: item.title,
          description: item.description,
          price: item.price,
          image: item.image || "",
          category: item.category || [],
        }))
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

  const handleNavigate = (id) => {
    showLoader("در حال بارگذاری...");
    router.push(`/roadmap/${id}`);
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
          {roadmaps.map((item) => {
            const isFlipped = flippedCards[item.id] || false;

            return (
              <div key={item.id} className="col-12 col-md-6 col-lg-4">
                <div className="flip-card-container">
                  <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                    <div
                      className="card h-100 shadow-sm d-flex flex-row"
                      style={{ minHeight: 180 }}
                    >
                      {(item.image || staticImages[item.title]) && (
                        <img
                          loading="lazy"
                          src={item.image || staticImages[item.title]}
                          alt={item.title}
                          className="img-fluid rounded-circle me-3 align-self-center"
                          style={{ width: 100, height: 100, objectFit: "cover" }}
                        />
                      )}

                      <div
                        className="card-body card-w d-flex flex-column justify-content-between"
                        style={{ flex: 1 }}
                      >
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h5 className="card-title fs-6">{item.title}</h5>
                          </div>
                                            <button
                            className="btn btn-sm btn-light ms-1 mt-1"
                            onClick={() => toggleFlip(item.id)}
                            style={{
                              borderRadius: "12px",
                              color: "#f39c12",
                              fontWeight: "bold",
                              whiteSpace: "nowrap"
                            }}>
                            راهنما
                          </button>
                        </div>

                        <p className="card-text fw-bold small">
                          قیمت: {toPersianDigits(item.price.toLocaleString())} تومان
                        </p>
                        <div
  className="d-flex align-items-center gap-2 mt-2 justify-content-end"
  style={{ minHeight: "32px" }}
>
  <div className="d-flex align-items-center gap-1">
    <CartControls item={item} />
  </div>
</div>

                      </div>
                    </div>

                    <div className="flip-card-back bg-back text-white p-4 rounded d-flex flex-column justify-content-between">
                      <p className="text-sm text-white">
                        {staticDescriptions[item.title] || "توضیحی برای این نقشه ثبت نشده است."}
                      </p>

                      <button
                        className="btn btn-light btn-sm mb-2"
                        style={{ width: "100px" }}
                        onClick={() => handleNavigate(item.id)}
                      >
                        معرفی نقشه
                      </button>

                      <button
                        className="btn btn-sm mt-1 align-self-start"
                        onClick={() => toggleFlip(item.id)}
                        style={{
                          transform: "rotateX(180deg)",
                          transition: "transform 0.6s ease",
                        }}
                      >
                        <TbArrowBackUpDouble size={32} color="#fff" />
                      </button>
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