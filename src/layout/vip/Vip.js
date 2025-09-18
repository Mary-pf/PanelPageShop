"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { FaCrown } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { useGlobalUI } from "@/context/GlobalUIContext";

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
  1: {
    image: "/images/gold-logo.png",
    duration: "365 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: بله",
      "گزارشات جامع: بله",
      "سیستم ارجاع: بله",
      "ابزارهای AI: بله",
      "پرونده‌های من: بله",
    ],
    highlight: false,
  },
  2: {
    image: "/images/silver-logo.png",
    duration: "365 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: بله",
      "گزارشات جامع: بله",
      "سیستم ارجاع: بله",
      "ابزارهای AI: بله",
      "پرونده‌های من: بله",
    ],
    highlight: true,
  },
  3: {
    image: "/images/bronze-logo.png",
    duration: "365 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: بله",
      "گزارشات جامع: بله",
      "سیستم ارجاع: بله",
      "ابزارهای AI: بله",
      "پرونده‌های من: بله",
    ],
    highlight: false,
  },
  4: {
    image: "/images/leather-logo.png",
    duration: "365 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: -",
      "گزارشات جامع: -",
      "سیستم ارجاع: بله",
      "ابزارهای AI: بله",
      "پرونده‌های من: بله",
    ],
    highlight: true,
  },
  5: {
    image: "/images/carbon-logo.png",
    duration: "365 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: -",
      "گزارشات جامع: -",
      "سیستم ارجاع: بله",
      "ابزارهای AI: بله",
      "پرونده‌های من: بله",
    ],
    highlight: false,
  },
  6: {
    image: "/images/ruby-logo.png",
    duration: "180 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: -",
      "گزارشات جامع: -",
      "سیستم ارجاع: بله",
      "ابزارهای AI: بله",
      "پرونده‌های من: بله",
    ],
    highlight: true,
  },
  7: {
    image: "/images/jade-logo.png",
    duration: "180 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: -",
      "گزارشات جامع: -",
      "سیستم ارجاع: بله",
      "ابزارهای AI: بله",
      "پرونده‌های من: بله",
    ],
    highlight: false,
  },
  8: {
    image: "/images/turquoise-logo.png",
    duration: "180 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: -",
      "گزارشات جامع: -",
      "سیستم ارجاع: بله",
      "ابزارهای AI: بله",
      "پرونده‌های من: بله",
    ],
    highlight: true,
  },
  9: {
    image: "/images/water-logo.png",
    duration: "90 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: -",
      "گزارشات جامع: -",
      "سیستم ارجاع: -",
      "ابزارهای AI: -",
      "پرونده‌های من: -",
    ],
    highlight: false,
  },
  10: {
    image: "/images/soil-logo.png",
    duration: "90 روز",
    features: [
      "تخفیف‌های 90 درصدی قیمت آزمون: بله",
      "ساختار سازمانی: -",
      "گزارشات جامع: -",
      "سیستم ارجاع: -",
      "ابزارهای AI: -",
      "پرونده‌های من: -",
    ],
    highlight: true,
  },
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const VIP = () => {
  const [plans, setPlans] = useState([]);
  const { showLoader, hideLoader, showToast } = useGlobalUI();
  const { addToCartServer, loading: cartLoading } = useCart();
  const [loading, setLoading] = useState(false);

  const didFetchVIP = useRef(false);

  useEffect(() => {
    if (didFetchVIP.current) return;
    didFetchVIP.current = true;

    const fetchVIPs = async () => {
      try {
        showLoader?.("در حال دریافت بسته‌های VIP...");
        const token = localStorage.getItem("loginToken");
        const res = await axios.get(`${API_BASE}/public/products/`, {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });

        const vips = Array.isArray(res.data?.products?.vips)
          ? res.data.products.vips
          : [];

        setPlans(
          vips.map((item) => {
            const id = item.handler_data?.id?.toString();
            const staticData = plansStatic[id] || {};
            return {
              id,
              title: item.title,
              duration: staticData.duration || "",
              priceValue: item.price,
              price: item.price
                ? toPersianNumber(String(item.price)) + " تومان"
                : "رایگان",
              image:
                staticData.image ||
                item.image ||
                item.image_url ||
                "/images/default.jpg",
              features: staticData.features || item.features || [],
              highlight: staticData.highlight || item.many === true,
              handlerId: item.handler ?? item.handler_id ?? "vip",
            };
          }),
        );
      } catch (err) {
        console.error("Error fetching VIP plans:", err);
        showToast("دریافت بسته‌ها ناموفق بود. سپس تلاش کنید.", "danger");
      } finally {
        hideLoader?.();
      }
    };

    fetchVIPs();
  }, [showLoader, hideLoader, showToast]);

  const handleBuyClick = async (plan) => {
    const token = localStorage.getItem("loginToken");
    if (!token) {
      showToast("ابتدا وارد شوید.", "warning");
      return;
    }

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

    setLoading(true);
    showLoader?.("در حال ارسال درخواست خرید...");

    try {
      const res = await fetch(`${API_BASE}/pay/cart/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch {}

      if (!res.ok) {
        const devMsgs = json?.devMessages;
        showToast(
          devMsgs?.join("\n") ||
            json?.message ||
            `خطا در ارسال (HTTP ${res.status})`,
          "danger",
        );
        return;
      }

      showToast("درخواست خرید با موفقیت ارسال شد.", "success");
    } catch (err) {
      console.error("Buy error:", err);
      showToast("خطا در ارتباط با سرور. دوباره تلاش کنید.", "danger");
    } finally {
      hideLoader?.();
      setLoading(false);
    }
  };

  return (
    <div className="container my-5" dir="rtl">
      <h4 className="text-center mb-4 text-light">
        <FaCrown
          className="mx-2"
          style={{ color: "#d9aa00", fontSize: "1.8rem" }}
        />
        بسته‌های VIP
      </h4>
      <p className="mb-4 text-center text-light">
        - با خرید اشتراک VIP علاوه بر شارژ فوق‌العاده و دسترسی به تمام امکانات،
        از تخفیف استثنائی محصولات ما بهره‌مند خواهید شد!
      </p>

      {plans.length === 0 ? (
        <p className="text-center">در حال دریافت بسته‌ها...</p>
      ) : (
        <div className="row justify-content-center">
          {plans
            .slice()
            .reverse()
            .map((plan) => (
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
                        style={{
                          width: "90px",
                          height: "90px",
                          objectFit: "cover",
                        }}
                      />
                    )}
                    <h5 className="card-title fw-bold">{plan.title}</h5>
                    <h6 className="card-subtitle mb-1 text-muted">
                      {plan.duration}
                    </h6>

                    {plan.features?.length > 0 && (
                      <ul className="list-group list-group-flush my-3">
                        {plan.features.map((feature, i) => (
                          <li
                            className="list-group-item text-end"
                            key={i}
                            style={{
                              fontSize: "0.9rem",
                              background: "transparent",
                            }}
                          >
                            {toPersianNumber(feature)}
                          </li>
                        ))}
                      </ul>
                    )}

                    <h6 className="card-subtitle mb-3 text-muted">
                      {plan.price}
                    </h6>

                    <button
                      className="btn btn-outline-light rounded-pill px-4"
                      onClick={() => handleBuyClick(plan)}
                      disabled={loading || cartLoading}
                    >
                      {plan.priceValue === 0
                        ? "رایگان"
                        : loading
                          ? "در حال ارسال..."
                          : "ارسال به سبد خرید"}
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
