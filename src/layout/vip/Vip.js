"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaCrown } from "react-icons/fa";
import { useLoading } from "@/context/LoadingContext";
import { useCart } from "@/context/CartContext";

import "./vipPlans.css";

/* تبدیل اعداد به فارسی */
const toPersianNumber = (input) => {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  return String(input).replace(/\d[\d,]*/g, (match) => {
    const rawNumber = match.replace(/,/g, "");
    if (isNaN(rawNumber)) return match;
    const formatted = Number(rawNumber).toLocaleString("en-US");
    return formatted.replace(/\d/g, (d) => persianDigits[d]);
  });
};

const plansStatic = {
  /* همون آبجکتِ قبلی (1..10) */
  "1": { image: "/images/gold-logo.png", duration: "365 روز", features: ["مدل زئوس: بله","مدل افلاطون: بله","حالت‌های خاص: بله"], highlight: false },
  "2": { image: "/images/silver-logo.png", duration: "365 روز", features: ["مدل زئوس: بله","مدل افلاطون: بله","حالت‌های خاص: بله"], highlight: true },
  "3": { image: "/images/bronze-logo.png", duration: "365 روز", features: ["مدل زئوس: بله","مدل افلاطون: بله","حالت‌های خاص: بله"], highlight: false },
  "4": { image: "/images/leather-logo.png", duration: "365 روز", features: ["مدل زئوس: بله","مدل افلاطون: بله","حالت‌های خاص: بله"], highlight: true },
  "5": { image: "/images/carbon-logo.png", duration: "365 روز", features: ["مدل زئوس: بله","مدل افلاطون: بله","حالت‌های خاص: بله"], highlight: false },
  "6": { image: "/images/ruby-logo.png", duration: "180 روز", features: ["مدل زئوس: بله","مدل افلاطون: بله","حالت‌های خاص: بله"], highlight: true },
  "7": { image: "/images/jade-logo.png", duration: "180 روز", features: ["مدل زئوس: بله","مدل افلاطون: بله","حالت‌های خاص: بله"], highlight: false },
  "8": { image: "/images/turquoise-logo.png", duration: "180 روز", features: ["مدل زئوس: بله","مدل افلاطون: بله","حالت‌های خاص: بله"], highlight: true },
  "9": { image: "/images/water-logo.png", duration: "90 روز", features: ["مدل زئوس: -","مدل افلاطون: بله","حالت‌های خاص: -"], highlight: false },
  "10": { image: "/images/soil-logo.png", duration: "90 روز", features: ["مدل زئوس: بله","مدل افلاطون: -","حالت‌های خاص: -"], highlight: true },
};

const VIP = () => {
  const [plans, setPlans] = useState([]);
  const { showLoader, hideLoader } = useLoading();
  const { addToCartServer, loading } = useCart();


  useEffect(() => {
    const fetchVIPs = async () => {
      try {
        showLoader?.("در حال دریافت بسته‌های VIP...");
        const token = localStorage.getItem("loginToken");
        const res = await axios.get("https://api.braintest.ir/v1/public/products/", {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });

        const vips = res.data?.products?.vips || [];
        const data = Array.isArray(vips) ? vips : [];

        setPlans(
          data.map((item) => {
            const id = item.handler_data?.id?.toString();
            const staticData = plansStatic[id] || {};
            return {
              id,
              title: item.title,
              duration: staticData.duration || "",
              priceValue: item.price,
              price: item.price ? toPersianNumber(String(item.price)) + " تومان" : "رایگان",
              image: staticData.image || item.image || item.image_url || "/images/default.jpg",
              features: staticData.features || item.features || [],
              highlight: staticData.highlight || item.many === true,
              handlerId: item.handler ?? item.handler_id ?? "vip", // handler واقعی که برای ارسال نیاز داریم
            };
          })
        );
      } catch (err) {
        console.error("Error fetching VIP plans:", err);
        alert("دریافت بسته‌ها ناموفق بود. سپس تلاش کنید.");
      } finally {
        hideLoader?.();
      }
    };

    fetchVIPs();
  }, []);

  

  const getToken = () => localStorage.getItem("loginToken");

  const formatNumber = (n) => {
    try { return new Intl.NumberFormat("fa-IR").format(n); } catch { return String(n); }
  };

  const handleBuyClick = async (plan) => {
    // فقط ارسال به سرور — نه addToCart و نه ریدایرکت
    const token = getToken();
    if (!token) {
      alert("ابتدا وارد شوید.");
      return;
    }

    // payload ساده: handler_id از plan.handlerId، data: { id: plan.id, count: 1, amount? }
    const payload = {
      handler_id: plan.handlerId ?? "vip",
      data: {
        id: String(plan.id),
        count: 1,
      },
    };

    if (typeof plan.priceValue !== "undefined" && plan.priceValue !== null) {
      payload.data.amount = plan.priceValue;
    }

    console.log("Buy payload:", payload);

    try {
      showLoader?.("در حال ارسال درخواست خرید...");
      const res = await fetch("https://api.braintest.ir/v1/pay/cart/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      let json = null;
      try { json = JSON.parse(text); } catch (e) { /* not json */ }

      console.log("Buy response status:", res.status);
      console.log("Response text:", text);

      if (!res.ok) {
        const devMsgs = json?.devMessages;
        if (Array.isArray(devMsgs) && devMsgs.length) {
          alert(devMsgs.join("\n"));
        } else {
          alert(json?.message || text || `خطا در ارسال (HTTP ${res.status})`);
        }
        return;
      }

      // موفقیت — نمایش cart بر اساس شکل مورد نظر
      if (json?.cart) {
        const total = json.cart.total_price ?? null;
        const details = Array.isArray(json.cart.details) ? json.cart.details : [];

        const lines = details.map((d, idx) => {
          const title = d?.title || d?.id || `آیتم ${idx + 1}`;
          const count = typeof d?.count !== "undefined" ? formatNumber(d.count) : "-";
          const price = typeof d?.price !== "undefined" ? formatNumber(d.price) : "-";
          return `${title} — تعداد: ${count} — قیمت: ${price}`;
        });

        let msg = "خرید شما با موفقیت ثبت شد.\n\n";
        if (total !== null) msg += `مجموع سبد: ${formatNumber(total)}\n\n`;
        if (lines.length) msg += "جزئیات:\n" + lines.join("\n");
        alert(msg);
      } else {
        alert(json?.message || "درخواست با موفقیت انجام شد.");
      }
    } catch (err) {
      console.error("Buy error:", err);
      alert("خطا در ارتباط با سرور. دوباره تلاش کنید.");
    } finally {
      hideLoader?.();
    }
  };

  return (
    <div className="container my-5" dir="rtl">
      <h4 className="text-center mb-4">
        <FaCrown className="mx-2" style={{ color: "#d9aa00", fontSize: "1.8rem" }} />
        بسته‌های VIP
      </h4>
      <p className="mb-4 text-center">
        - با خرید اشتراک VIP علاوه بر شارژ فوق‌العاده و دسترسی به تمام امکانات، از تخفیف استثنائی محصولات ما بهره‌مند خواهید شد!
      </p>

      {plans.length === 0 ? (
        <p className="text-center">در حال دریافت بسته‌ها...</p>
      ) : (
        <div className="row justify-content-center">
          {plans.map((plan) => (
            <div className="col-12 col-sm-6 col-lg-4 mb-4" key={plan.id}>
              <div
                className={`card h-100 rounded-4 border-0 shadow-sm ${plan.highlight ? "vip-highlight" : "vip-normal"}`}
                style={{ transition: "transform 0.3s", cursor: "pointer" }}
              >
                <div className="card-body text-center">
                  {plan.image && (
                    <img
                      src={plan.image}
                      alt={plan.title}
                      className="mb-3 rounded-circle border border-secondary"
                      style={{ width: "90px", height: "90px", objectFit: "cover" }}
                    />
                  )}
                  <h5 className="card-title fw-bold">{plan.title}</h5>
                  <h6 className="card-subtitle mb-1 text-muted">{plan.duration}</h6>

                  {plan.features?.length > 0 && (
                    <ul className="list-group list-group-flush my-3">
                      {plan.features.map((feature, i) => (
                        <li
                          className="list-group-item text-end"
                          key={i}
                          style={{ fontSize: "0.9rem", background: "transparent" }}
                        >
                          {toPersianNumber(feature)}
                        </li>
                      ))}
                    </ul>
                  )}

                  <h6 className="card-subtitle mb-3 text-muted">{plan.price}</h6>

                  <button
                    className="btn btn-outline-light rounded-pill px-4"
                    onClick={() => handleBuyClick(plan)}
                  >
                    {plan.priceValue === 0 ? "رایگان" : "ارسال به سبد خرید"}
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
