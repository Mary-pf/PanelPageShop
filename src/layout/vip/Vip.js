"use client";
import Link from "next/link";
import React, { useEffect } from "react";
import { FaCrown } from "react-icons/fa";

import { useLoading } from "@/context/LoadingContext";


const plans = [
  {
    title: "رایگان (بدون اشتراک)",
    price: "مدت بسته: نامحدود",
    image: "/images/free.jpg",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: -",
      "حالت‌های خاص: - ",
      "قیمت آزمون‌ها: 80` 210` 500 هزار تومان",
      "قیمت آزمون‌ها: 2500000 تومان",
      "مبلغ پرداختی: رایگان",
      "شارژ فوق‌العاده: رایگان",
    ],
    highlight: false,
  },
  {
    title: "بسته خاکی",
    price: "90 روز",
    image: "/images/soil-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: -",
      "حالت‌های خاص: - ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 649000 تومان",
      "شارژ فوق‌العاده: 685000 تومان",
    ],
    highlight: true,
  },
  {
    title: "بسته آبی",
    price: "90 روز",
    image: "/images/water-logo.png",
    features: [
      "مدل زئوس: -",
      "مدل افلاطون: بله",
      "حالت‌های خاص: - ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 849000 تومان",
      "شارژ فوق‌العاده: 900000 تومان",
    ],
    highlight: false,
  },
  {
    title: "بسته فیروزه‌ای",
    price: "180 روز",
    image: "/images/turquoise-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 1000000 تومان",
      "شارژ فوق‌العاده: 1100000 تومان",
    ],
    highlight: true,
  },
  {
    title: "بسته یشمی",
    price: "180 روز",
    image: "/images/jade-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 2500000 تومان",
      "شارژ فوق‌العاده: 2690000 تومان",
    ],
    highlight: false,
  },
  {
    title: "بسته یاقوتی",
    price: "180 روز",
    image: "/images/ruby-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 5000000 تومان",
      "شارژ فوق‌العاده: 5460000 تومان",
    ],
    highlight: true,
  },
  {
    title: "بسته کربنی",
    price: "365 روز",
    image: "/images/carbon-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 7000000 تومان",
      "شارژ فوق‌العاده: 7700000 تومان",
    ],
    highlight: false,
  },
  {
    title: "بسته چرمی",
    price: "365 روز",
    image: "/images/leather-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 17000000 تومان",
      "شارژ فوق‌العاده: 19600000 تومان",
    ],
    highlight: true,
  },
  {
    title: "بسته برنزی",
    price: "365 روز",
    image: "/images/bronze-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 35000000 تومان",
      "شارژ فوق‌العاده: 42500000 تومان",
    ],
    highlight: false,
  },
  {
    title: "بسته نقره‌ای",
    price: "365 روز",
    image: "/images/silver-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله ",
      "قیمت آزمون‌ها: 9 `12 `15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 75000000 تومان",
      "شارژ فوق‌العاده: 10700000 تومان",
    ],
    highlight: true,
  },
  {
    title: "بسته طلایی",
    price: "365 روز",
    image: "/images/gold-logo.png",
    features: [
      "مدل زئوس: بله",
      "مدل افلاطون: بله",
      "حالت‌های خاص: بله ",
      "قیمت آزمون‌ها: 9` 12` 15 هزار تومان",
      "قیمت آزمون‌ها: 250000 تومان",
      "مبلغ پرداختی: 215000000 تومان",
      "شارژ فوق‌العاده: 400000000 تومان",
    ],
    highlight: false,
  },
];

  const { hideLoader } = useLoading();

  useEffect(() => {
    hideLoader();
  }, []);


const toPersianNumber = (input) => {
  const { hideLoader } = useLoading();
  
  useEffect(() => {
    hideLoader();  // همین‌جا لودینگ رو مخفی کن
  }, []);
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  
  return input.replace(/\d[\d,]*/g, (match) => {
    // حذف کاما و تبدیل به عدد
    const rawNumber = match.replace(/,/g, "");
    if (isNaN(rawNumber)) return match;
    
    const formatted = Number(rawNumber).toLocaleString("en-US");
    
    // تبدیل به فارسی
    return formatted.replace(/\d/g, (d) => persianDigits[d]);
  });
};

const VIP = () => {
  return (
    <div className="container my-5" dir="rtl">
      <h4 className="text-center mb-4 ">
        <FaCrown
          className="mx-2"
          style={{ color: "#d9aa00", fontSize: "1.8rem" }}
        />
        بسته‌های VIP
      </h4>
      <p className="mb-4">
        - با خرید اشتراک VIP علاوه بر شارژ فوق‌العاده و دسترسی به تمام امکانات،
        از تخفیف استثنائی محصولات ما بهره‌مند خواهید شد!
      </p>
      <div className="row justify-content-center">
        {plans.map((plan, index) => (
          <div className="col-md-4 mb-4" key={index}>
            <div
              className={`card h-100 shadow-sm ${
                plan.highlight ? "border-custom border-2" : "bg-custom"
              }`}
            >
              <div className="card-body text-center">
                {plan.image && (
                  <img
                    src={plan.image}
                    alt={plan.title}
                    className="mb-3 rounded-circle"
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover",
                    }}
                  />
                )}
                <h5 className="card-title">{plan.title}</h5>
                <h6 className="card-subtitle mb-2 text-muted">
                  {toPersianNumber(plan.price)}
                </h6>
                <ul className="list-group list-group-flush my-3">
                  {plan.features.map((feature, i) => (
                    <li className="list-group-item" key={i}>
                      {toPersianNumber(feature)}
                    </li>
                  ))}
                </ul>
                <Link href="/wallet">
                  <button className="btn btn-outline">خرید</button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VIP;
