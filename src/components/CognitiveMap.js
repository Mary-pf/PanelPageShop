"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useCart } from "@/context/CartContext";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import CartControls from "./CartControls";

// تبدیل اعداد به فارسی
const toPersianDigits = (num) =>
  num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const RoadmapPage = () => {
  const { cartItems } = useCart();
  const { showLoader, hideLoader } = useLoading();
  const router = useRouter();

  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch roadmaps dynamically
  useEffect(() => {
    const fetchRoadmaps = async () => {
      setLoading(true);
      showLoader("در حال دریافت نقشه‌ها...");
      try {
        const token = localStorage.getItem("loginToken");
        const res = await axios.get("https://api.braintest.ir/v1/public/products/", {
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
            id: item.handler_data.id,
            title: item.title,
            description: item.description,
            price: item.price,
            image: item.image || "",
          }))
        );
      } catch (err) {
        console.error("Error fetching roadmaps:", err);
      } finally {
        hideLoader();
        setLoading(false);
      }
    };
    fetchRoadmaps();
  }, []);

  const getQuantity = (id) => {
    const found = cartItems.find((i) => i.id === id);
    return found ? found.quantity : 0;
  };

  const handleNavigate = (id) => {
    showLoader("در حال بارگذاری...");
    router.push(`/roadmap/${id}`);
    hideLoader();
  };

  return (    
    <div className="container my-4" dir="rtl">
      <h2 className="mb-4 text-center">نقشه‌های شناخت</h2>

      {loading ? (
        <p className="text-center">در حال دریافت نقشه‌ها...</p>
      ) : (
        <div className="row g-3">
          {roadmaps.map((item) => (
            <div key={item.id} className="col-12 col-md-6 col-lg-4">
              <div
                className="card h-100 shadow-sm d-flex flex-row"
                style={{ minHeight: 180 }}
              >
                {item.image && (
                  <img
                                              loading="lazy"
                    src={item.image}
                    alt={item.title}
                    className="img-fluid rounded-circle me-3 align-self-center"
                    style={{ width: 100, height: 100, objectFit: 'cover' }}
                  />
                )}


<div className="card-body card-w d-flex flex-column justify-content-between" style={{ flex: 1 }}>
                    <div>
                      <h5 className="card-title fs-6">{item.title}</h5>
                      <p className="card-text small">{item.description}</p>
                    </div>
                    <p className="card-text fw-bold small">
                      قیمت: {toPersianDigits(item.price.toLocaleString())} تومان
                    </p>
                    <div className="d-flex align-items-center gap-2 mt-2 justify-content-end" style={{ minHeight: "32px" }}>
                      <CartControls item={item} />
                    </div>
                    <div className="d-flex align-items-center gap-2 mt-2 justify-content-end" style={{ minHeight: "32px" }}>
                      <button
                        className="btn btn-outline-md btn-sm"
                        style={{ width: "300px" }}
                        onClick={() => handleNavigate(`/exams/${exam.id}`)}
                      >
                        معرفی آزمون
                      </button>
                    </div>
                  </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RoadmapPage;
