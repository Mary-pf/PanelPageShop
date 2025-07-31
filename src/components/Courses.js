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

const categories = [
  "همه",
  "کودک و نوجوان",
  "بزرگسالان 16 سال و بزرگتر",
  "تخصصی",
  "ویژه مدارس",
  "ویژه کلینیک‌ها",
];

const Courses = () => {
  const router = useRouter();
  const { cartItems } = useCart();
  const { showLoader, hideLoader } = useLoading();

  const [exams, setExams] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("همه");
  const [loadingExams, setLoadingExams] = useState(false);

  // دریافت آزمون‌ها با axios از مسیر public/products/tests با توکن
  useEffect(() => {
    const fetchExams = async () => {
      setLoadingExams(true);
      try {
        const token = localStorage.getItem("loginToken");
        const res = await axios.get("https://api.braintest.ir/v1/public/products/", {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        // استخراج لیست آزمون‌ها از ساختار پاسخ
        const data =
          res.data?.products?.tests && Array.isArray(res.data.products.tests)
            ? res.data.products.tests
            : [];
        setExams(
  data.map((item) => ({
    id: item.handler_data.id, // ✅ این باید دقیقا مقدار مانند "MOCI" باشد
    title: item.title,
    description: item.description,
    price: item.price,
    image: item.image || "",
    category: item.category || [],
  }))
);

      } catch (error) {
        console.error("Error fetching exams:", error);
      } finally {
        setLoadingExams(false);
      }
    };
    fetchExams();
  }, []);

  // فیلتر بر اساس دسته
  const filteredExams = React.useMemo(() => {
    if (!Array.isArray(exams)) return [];
    if (selectedCategory === "همه") return exams;
    return exams.filter((exam) =>
      Array.isArray(exam.category)
        ? exam.category.includes(selectedCategory)
        : exam.category === selectedCategory
    );
  }, [exams, selectedCategory]);

  // گرفتن تعداد از سبد
  const getQuantity = (id) => {
    const item = cartItems.find((i) => i.id === id);
    return item ? item.quantity : 0;
  };

  // ناوبری با لودر
  const handleNavigate = (path) => {
    showLoader("در حال بارگذاری...");
    router.push(path);
    hideLoader();
  };

  return (
    <div className="container my-4" dir="rtl">
      <h2 className="mb-4 text-center">آزمون‌های روانشناختی</h2>
      {loadingExams && <p className="text-center">در حال دریافت آزمون‌ها...</p>}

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
        {filteredExams.length > 0 ? (
          filteredExams.map((exam) => {
            const quantity = getQuantity(exam.id);
            return (
              <div key={exam.id} className="col-12 col-md-6 col-lg-4">
                <div
                  className="card card-e h-100 shadow-sm d-flex flex-row"
                  style={{ minHeight: "180px" }}
                >
                  {exam.image && (
                    <img
                  loading="lazy"
                      src={exam.image}
                      alt={exam.title}
                      className="img-fluid rounded-circle me-3 align-self-center"
                      style={{ 
                        width: "100px",
                        height: "100px",
                        objectFit: "cover" }}
                    />
                  )}
                  

                  <div className="card-body card-w d-flex flex-column justify-content-between" style={{ flex: 1 }}>
                    <div>
                      <h5 className="card-title fs-6">{exam.title}</h5>
                      <p className="card-text small">{exam.description}</p>
                    </div>
                    <p className="card-text fw-bold small">
                      قیمت: {toPersianDigits(exam.price.toLocaleString())} تومان
                    </p>
                    <div className="d-flex align-items-center gap-2 mt-2 justify-content-end" style={{ minHeight: "32px" }}>
                      <CartControls item={exam} />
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
            );
          })
        ) : (
          !loadingExams && <p className="text-center">آزمونی برای نمایش وجود ندارد.</p>
        )}
      </div>
    </div>
  );
};

export default Courses;
