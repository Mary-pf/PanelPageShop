"use client";

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { FaPlus, FaMinus } from "react-icons/fa";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import CartControls from "./CartControls";

const initialExams = [
  { id: "IVA2", title: "IVA2", description: "ارزیابی دامنه توجه دیداری و شنیداری", price: 500000, image: "/images/IVA2.png", category: ["تخصصی", "ویژه کلینیک‌ها"] },
  { id: "YEMSQ", title: "YEMSQ", description: "طرحواره ناسازگار", price: 210000, image: "/images/YEMSQ.png", category: ["تخصصی", "ویژه کلینیک‌ها"] },
  { id: "NEO", title: "NEO", description: "شخصیت نئو", price: 210000, image: "/images/NEO.png", category: ["بزرگسالان 16 سال و بزرگتر", "ویژه کلینیک‌ها"] },
  { id: "GARDNER", title: "GARDNER", description: "هوش چندگانه گاردنر", price: 210000, image: "/images/GARDNER.png", category: ["ویژه مدارس", "کودک و نوجوان"]  },
  { id: "MMPI", title: "MMPI", description: "شخصیت مینه سوتا", price: 210000, image: "/images/MMPI.png", category: ["بزرگسالان 16 سال و بزرگتر", "ویژه کلینیک‌ها"] },
  { id: "SII", title: "SII", description: "رغبت سنج شغلی و تحصیلی استرانگ", price: 210000, image: "/images/SII.png", category: ["ویژه مدارس", "بزرگسالان 16 سال و بزرگتر"] },
  { id: "MCMI", title: "MCMI", description: "چند محوری میلون ۴", price: 210000, image: "/images/MCMI.png", category: ["بزرگسالان 16 سال و بزرگتر", "تخصصی"] },
  { id: "HOLLAND", title: "HOLLAND", description: "هالند", price: 210000, image: "/images/HOLLAND.png", category: ["بزرگسالان 16 سال و بزرگتر", "ویژه مدارس"] },
  { id: "MBTI", title: "MBTI", description: "سنخ‌نمای شخصیتی مایرز-بریگز", price: 80000, image: "/images/MBTI.png", category: ["ویژه مدارس" , "بزرگسالان 16 سال و بزرگتر"] },
  { id: "BNQ", title: "BNQ", description: "نیازهای اساسی گلاسر", price: 80000, image: "/images/BNQ.png", category: ["کودک و نوجوان", "ویژه مدارس"] },
  { id: "CAQ", title: "CAQ", description: "اضطراب کتل", price: 80000, image: "/images/CAQ.png",   category: ["بزرگسالان 16 سال و بزرگتر", "کودک و نوجوان", "ویژه کلینیک‌ها"] },
  { id: "RCPM", title: "RCPM", description: "هوش ریون کودکان", price: 30000, image: "/images/RCPM.png", category: "کودک و نوجوان" },
  { id: "APM", title: "APM", description: "هوش ریون پیشرفته", price: 30000, image: "/images/APM.png", category: "بزرگسالان 16 سال و بزرگتر" },
  { id: "EPM", title: "EPT", description: "شخصیت کارآفرین", price: 80000, image: "/images/EPT.png", category: ["بزرگسالان 16 سال و بزرگتر", "ویژه مدارس"] },
  { id: "BARON", title: "BARON", description: "هوش هیجانی بار-آن", price: 80000, image: "/images/BARON.png", category: "بزرگسالان 16 سال و بزرگتر" },
  { id: "CDI", title: "CDI", description: "افسردگی کودکان و نوجوانان ماریاکواس", price: 80000, image: "/images/CDI.png", category: ["کودک و نوجوان", "ویژه کلینیک‌ها"] },
  { id: "BDI", title: "BDI", description: "افسردگی بک ۲", price: 80000, image: "/images/BDI.jpeg", category: "بزرگسالان 16 سال و بزرگتر" },
  { id: "MOCI", title: "MOCI", description: "وسواس فکری-عملی مادزلی", price: 80000, image: "/images/MOCI.png", category: ["بزرگسالان 16 سال و بزرگتر", ",ویژه کلینیک‌ها"] },
];

const categories = [
  "همه",
  "کودک و نوجوان",
  "بزرگسالان 16 سال و بزرگتر",
  "تخصصی",
  "ویژه مدارس",
  "ویژه کلینیک‌ها",
];

const toPersianDigits = (num) =>
  num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const Courses = () => {
   const router = useRouter();
  const { cartItems, addToCart, removeFromCart, updateQuantity } = useCart();
  const [showControls, setShowControls] = useState({});
  const [customAmounts, setCustomAmounts] = useState({});
    const { showLoader, hideLoader } = useLoading();
  const [selectedCategory, setSelectedCategory] = useState("همه");

 const filteredExams =
  selectedCategory === "همه"
    ? initialExams
    : initialExams.filter((exam) =>
        Array.isArray(exam.category)
          ? exam.category.includes(selectedCategory)
          : exam.category === selectedCategory
      );


  const getQuantity = (id) => {
    const item = cartItems.find((i) => i.id === id);
    return item ? item.quantity : 0;
  };
  

  const handleAddClick = (id, exam) => {
    addToCart(exam);
    setShowControls((prev) => ({ ...prev, [id]: true }));
    setCustomAmounts((prev) => ({ ...prev, [id]: getQuantity(id) + 1 }));
  };

  const handleNavigate = (path) => {
    showLoader("در حال بارگذاری...");
    router.push(path);
  };

  const handleRemoveClick = (id) => {
    removeFromCart(id);
    const quantityAfterRemove = getQuantity(id) - 1;
    if (quantityAfterRemove <= 0) {
      setShowControls((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
      setCustomAmounts((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    } else {
      setCustomAmounts((prev) => ({ ...prev, [id]: quantityAfterRemove }));
    }
  };

  const handleCustomAmountChange = (e, id) => {
    const val = e.target.value.replace(/\D/g, "");
    const quantity = val === "" ? 0 : Number(val);
    updateQuantity(id, quantity);

    if (quantity === 0) {
      setShowControls((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
      setCustomAmounts((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    } else {
      setShowControls((prev) => ({ ...prev, [id]: true }));
      setCustomAmounts((prev) => ({ ...prev, [id]: quantity }));
    }
  };

  return (
    <div className="container my-4" dir="rtl">
      <h2 className="mb-4 text-center">آزمون‌های روانشناختی</h2>

      {/* دسته‌بندی‌ها */}
   <div
        className="d-flex justify-content-center overflow-auto gap-2 mb-4 px-2 py-1"
        style={{ scrollbarWidth: "none" }}
      >
{categories.map((category) => (
          <button
            key={category}
            className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold shadow-sm flex-shrink-0 ${
              selectedCategory === category
                ? "btn-primary text-white"
                : "btn-outline-secondary"
            }`}
            onClick={() => setSelectedCategory(category)}
            style={{
              whiteSpace: "nowrap",
              minWidth: "80px",
              transition: "all 0.3s ease",
            }}
          >
            {category}
          </button>
        ))}
      </div>


      {/* لیست آزمون‌ها */}
      <div className="row g-3">
        {filteredExams.map((exam) => {
          const quantity = getQuantity(exam.id);
          const controlsVisible = showControls[exam.id] || quantity > 0;

          return (
            <div key={exam.id} className="col-12 col-md-6 col-lg-4">
              <div
                className="card card-e h-100 shadow-sm d-flex flex-row"
                style={{ minHeight: "180px" }}
              >
                {exam.image && (
                  <img
                    src={exam.image}
                    alt={exam.title}
                    className="img-fluid rounded-circle me-3 align-self-center"
                    style={{
                      width: "100px",
                      height: "100px",
                      objectFit: "cover",
                    }}
                  />
                )}

                <div
                  className="card-body card-w d-flex flex-column justify-content-between"
                  style={{ flex: "1" }}
                >
                  <div>
                    <h5 className="card-title fs-6">{exam.title}</h5>
                    <p className="card-text small">{exam.description}</p>
                  </div>
                  <p className="card-text fw-bold small">
                    قیمت: {toPersianDigits(exam.price.toLocaleString())} تومان
                  </p>

                  <div
                    className="d-flex align-items-center gap-2 mt-2 justify-content-end"
                    style={{ minHeight: "32px" }}
                  >
<CartControls item={exam} />
                  </div>
                  <div
                    className="d-flex align-items-center gap-2 mt-2 justify-content-end"
                    style={{ minHeight: "32px" }}
                  >
                    <button
                      className="btn btn-outline-md btn-sm"
                      style={{ width: "300px" }}
                      // onClick={}
                    >
                      معرفی آزمون
                    </button>
                    {/* <button
                      className="btn btn-outline btn-sm"
                      style={{ width: "100px" }}
                      // onClick={}
                    >
                      گزارش
                    </button>      */}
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

export default Courses;
