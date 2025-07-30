"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaCrown } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";

// تبدیل اعداد به فارسی
const toPersianNumber = (input) => {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  return input.replace(/\d[\d,]*/g, (match) => {
    const rawNumber = match.replace(/,/g, "");
    if (isNaN(rawNumber)) return match;
    const formatted = Number(rawNumber).toLocaleString("en-US");
    return formatted.replace(/\d/g, (d) => persianDigits[d]);
  });
};

const VIP = () => {
  const [plans, setPlans] = useState([]);
  const { showLoader, hideLoader } = useLoading();
  const router = useRouter();

  useEffect(() => {
    const fetchVIPs = async () => {
      showLoader("در حال دریافت بسته‌های VIP...");
      try {
        const token = localStorage.getItem("loginToken");
        const res = await axios.get("https://api.braintest.ir/v1/public/products/", {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        const vips = res.data?.products?.vips;
        const data = Array.isArray(vips) ? vips : [];
        setPlans(
          data.map((item) => ({
            id: item.handler_data.id,
            title: item.title,
            price: item.price,
            image: item.image || item.image_url || "",
            highlight: item.many === true,
          }))
        );
      } catch (err) {
        console.error("Error fetching VIP plans:", err);
      } finally {
        hideLoader();
      }
    };
    fetchVIPs();
  }, []);

  const handleBuyClick = (plan) => {
    const item = {
      id: plan.id,
      title: plan.title,
      price: plan.price,
      quantity: 1,
      type: "vip",
      image: plan.image,
    };
    localStorage.setItem("pendingCartItem", JSON.stringify(item));
    router.push("/cart");
  };

  return (
    <div className="container my-5" dir="rtl">
      <h4 className="text-center mb-4">
        <FaCrown className="mx-2" style={{ color: "#d9aa00", fontSize: "1.8rem" }} />
        بسته‌های VIP
      </h4>
      {plans.length === 0 ? (
        <p className="text-center">در حال دریافت بسته‌ها...</p>
      ) : (
        <div className="row justify-content-center">
          {plans.map((plan) => (
            <div className="col-md-4 mb-4" key={plan.id}>
              <div className={`card h-100 shadow-sm ${plan.highlight ? "border-custom border-2" : "bg-custom"}`}>
                <div className="card-body text-center">
                  {plan.image && (
                    <img
                    loading="lazy"
                      src={plan.image}
                      alt={plan.title}
                      className="mb-3 rounded-circle"
                      style={{ width: "80px", height: "80px", objectFit: "cover" }}
                    />
                  )}
                  <h5 className="card-title">{plan.title}</h5>
                  <h6 className="card-subtitle mb-2 text-muted">
                    {toPersianNumber(plan.price.toString())} تومان
                  </h6>
                  <button className="btn btn-outline" onClick={() => handleBuyClick(plan)}>
                    {plan.price === 0 ? "رایگان" : "خرید"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VIP;
