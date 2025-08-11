"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaCrown } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";
import "./vipPlans.css";
import { useCart } from "@/context/CartContext";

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

const planBackgroundColors = {
  gold: "#d9aa00",       // طلایی
  silver: "#c0c0c0",     // نقره‌ای
  bronze: "#cd7f32",     // برنزی
  leather: "#7b4f24",    // چرمی قهوه‌ای تیره
  water: "#1e90ff",      // آبی
  turquoise: "#40e0d0",  // فیروزه‌ای
  jade: "#00a86b",       // یشمی سبز
  ruby: "#9b111e",       // یاقوتی قرمز
  soil: "#836953",       // خاکی
  carbon: "#333333",     // ذغالی
};


// داده‌ها و متون استاتیک مرتبط با هر id (کلیدها رشته هستند)
const plansStatic = {
  "1": {
    image: "/images/gold-logo.png",
    duration: "365 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله",
    ],
    highlight: false,
  },
  "2": {
    image: "/images/silver-logo.png",
    duration: "365 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله",
    ],
    highlight: true,
  },
  "3": {
    image: "/images/bronze-logo.png",
    duration: "365 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله",
    ],
    highlight: false,
  },
  "4": {
    image: "/images/leather-logo.png",
    duration: "365 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله",
    ],
    highlight: true,
  },
  "5": {
    image: "/images/carbon-logo.png",
    duration: "365 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله",
    ],
    highlight: false,
  },
  "6": {
    image: "/images/ruby-logo.png",
    duration: "180 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله",
    ],
    highlight: true,
  },
  "7": {
    image: "/images/jade-logo.png",
    duration: "180 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله",
    ],
    highlight: false,
  },
  "8": {
    image: "/images/turquoise-logo.png",
    duration: "180 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله",
    ],
    highlight: true,
  },
  "9": {
    image: "/images/water-logo.png",
    duration: "90 روز",
    features: [
      "مدل زئوس: -",
      "مدل افلاطون: بله",
      "حالت‌های خاص: -",
    ],
    highlight: false,
  },
  "10": {
    image: "/images/soil-logo.png",
    duration: "90 روز",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: -",
      "حالت‌های خاص: -",
    ],
    highlight: true,
  },
};

const VIP = () => {
  const [plans, setPlans] = useState([]);
  const { showLoader, hideLoader } = useLoading();
  const router = useRouter();
  const { addToCart } = useCart();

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
              price: toPersianNumber(item.price.toString()) + " تومان",
              image: staticData.image || item.image || item.image_url || "/images/default.jpg",
              // description: staticData.description || item.description || "",
              features: staticData.features || item.features || [],
              highlight: staticData.highlight || item.many === true,
            };
          })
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
  id: `vip/${plan.id}`,  // حتما اینکار رو انجام بده
  title: plan.title,
  price: plan.priceValue || 0,
  type: "vip",
  image: plan.image,
  handlerId: "vip",  // حتما اضافه کن
};


  console.log("Plan to add:", plan);
  console.log("Item created:", item);

  try {
    addToCart(item);
    console.log("Added to cart successfully");
  } catch (error) {
    console.error("Error adding to cart:", error);
  }

  router.push("/cart");
};


  return (
    <div className="container my-5" dir="rtl">
      <h4 className="text-center mb-4">
        <FaCrown className="mx-2" style={{ color: "#d9aa00", fontSize: "1.8rem" }} />
        بسته‌های VIP
      </h4>
      <p className="mb-4 text-center">
        - با خرید اشتراک VIP علاوه بر شارژ فوق‌العاده و دسترسی به تمام امکانات،
        از تخفیف استثنائی محصولات ما بهره‌مند خواهید شد!
      </p>

      {plans.length === 0 ? (
        <p className="text-center">در حال دریافت بسته‌ها...</p>
      ) : (
        <div className="row justify-content-center">
          {plans.map((plan) => (
            <div className="col-12 col-sm-6 col-lg-4 mb-4" key={plan.id}>
              <div
                className={`card h-100 rounded-4 border-0 shadow-sm ${
                  plan.highlight ? "vip-highlight" : "vip-normal"
                }`}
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

                  {/* نمایش مدت اشتراک */}
                  <h6 className="card-subtitle mb-1 text-muted">{plan.duration}</h6>

                  {/* نمایش قیمت */}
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
                    {plan.priceValue === 0 ? "رایگان" : "خرید"}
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
