'use client';

import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { FaPlus, FaMinus } from "react-icons/fa";

// لیست آزمون‌ها با دسته‌بندی اضافه شده
const initialExams = [
  {
    id: 1,
    title: "مسیرشناس (استعدادیابی)",
    description: "مناسب تمامی گروه‌های سنی",
    price: 500000,
    image: "/images/TALENT.png",
    category: "عمومی",
  },
  {
    id: 2,
    title: "گام‌های مشترک (تعامل معلم و دانش‌آموز)",
    description: "۱۳ سال و بزرگتر",
    price: 210000,
    image: "/images/TEACHER_STUDENT_T.png",
    category: "مدرسه",
  },
  {
    id: 3,
    title: "گام‌های مشترک (تعامل معلم و دانش‌آموز)",
    description: "کوچکتر از ۱۳ سال",
    price: 210000,
    image: "/images/TEACHER_STUDENT_K.png",
    category: "کودک",
  },
  {
    id: 4,
    title: "راز فرزندان (تعامل والدین و فرزند)",
    description: "16 سال و بزرگتر",
    price: 210000,
    image: "/images/PARENT_CHILD_16.png",
    category: "خانواده",
  },
  {
    id: 5,
    title: "نخبگان فردا ",
    description: "(گزینش مدارس - متوسطه اول)",
    price: 210000,
    image: "/images/SCHOOL_ENTRANCE_EXAM_6_TO_7.png",
    category: "مدرسه",
  },
  {
    id: 6,
    title: "نخبگان فردا ",
    description: "(گزینش مدارس - دبستان)",
    price: 210000,
    image: "/images/SCHOOL_ENTRANCE_EXAM_0_TO_1.png",
    category: "مدرسه",
  },
  {
    id: 7,
    title: "نخبگان فردا ",
    description: "(گزینش مدارس - متوسطه دوم)",
    price: 210000,
    image: "/images/SCHOOL_ENTRANCE_EXAM_9_TO_10.png",
    category: "مدرسه",
  },
  {
    id: 8,
    title: "مسیر شناخت",
    description: "آینده‌ساز: کشف استعدادها برای انتخاب رشته",
    price: 210000,
    image: "/images/1.png",
    comingSoon: true,
    category: "مدرسه",
  },
  {
    id: 9,
    title: "آینه خانواده ",
    description: "(شناخت و پرورش روابط خانوادگی)",
    price: 80000,
    image: "/images/a7.png",
    comingSoon: true,
    category: "خانواده",
  },
  {
    id: 10,
    title: "شروع آگاهانه ",
    description: "آمادگی برای فرزندآوری",
    price: 80000,
    image: "/images/part-7.jpeg",
    comingSoon: true,
    category: "خانواده",
  },
  {
    id: 11,
    title: "مسیر شناخت",
    description: "مسیر طلایی کنکور",
    price: 80000,
    image: "/images/part-3.jpeg",
    comingSoon: true,
    category: "مدرسه",
  },
  {
    id: 12,
    title: "ستاره‌های سازمان",
    description: "گزینش نیروی انسانی برتر",
    price: 30000,
    image: "/images/EPT.png",
    comingSoon: true,
    category: "بزرگسال",
  },
  {
    id: 13,
    title: "همسفر زندگی",
    description: "مشاوره پیش از ازدواج",
    price: 30000,
    image: "/images/WhatsApp Image 2025-05-31 at 5.17.42 PM.jpeg",
    comingSoon: true,
    category: "بزرگسال",
  },
  {
    id: 14,
    title: "سفر به دنیای والدین",
    description: "شناخت فرزندان از والدین",
    price: 80000,
    image: "/images/part-4.jpeg",
    comingSoon: true,
    category: "خانواده",
  },
  {
    id: 15,
    title: "سفر به دنیای عشق:",
    description: "کشف رازهای روابط عاطفی",
    price: 80000,
    image: "/images/part-2.jpeg",
    comingSoon: true,
    category: "بزرگسال",
  },
];

const toPersianDigits = (num) =>
  num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const CognitiveMap = () => {
  const { cartItems, addToCart, removeFromCart, updateQuantity } = useCart();
  const [showControls, setShowControls] = useState({});
  const [customAmounts, setCustomAmounts] = useState({});
  const [selectedCategory, setSelectedCategory] = useState("همه");

  const getQuantity = (id) => {
    const item = cartItems.find((i) => i.id === id);
    return item ? item.quantity : 0;
  };

  const handleAddClick = (id, exam) => {
    addToCart(exam);
    setShowControls((prev) => ({ ...prev, [id]: true }));
    setCustomAmounts((prev) => ({ ...prev, [id]: getQuantity(id) + 1 }));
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

  const filteredExams =
    selectedCategory === "همه"
      ? initialExams
      : initialExams.filter((exam) => exam.category === selectedCategory);

  return (
    <div className="container my-4" dir="rtl">
      <h2 className="mb-4 text-center">نقشه‌های شناخت</h2>

      <div
  className="d-flex justify-content-center overflow-auto gap-2 mb-4 px-2 py-1"
  style={{ scrollbarWidth: "none" }}
>
  {["همه", "عمومی", "مدرسه", "کودک", "خانواده", "بزرگسال"].map((category) => (
    <button
      key={category}
      className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold shadow-sm flex-shrink-0 ${
        selectedCategory === category ? "btn-primary text-white" : "btn-outline-secondary"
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


{/* <div
        className="d-flex justify-content-center flex-wrap gap-3 mb-4 px-2"
        style={{ userSelect: "none" }}
      >


      <ul className="nav nav-tabs mb-3">
  {["همه", "عمومی", "مدرسه", "کودک", "خانواده", "بزرگسال"].map((category) => (
    <li className="nav-item" key={category}>
      <button
        className={`nav-link ${selectedCategory === category ? "active" : ""}`}
        onClick={() => setSelectedCategory(category)}
      >
        {category}
      </button>
    </li>
  ))}
</ul>

      </div> */}


      <div className="row g-3">
        {filteredExams.map((exam) => {
          const quantity = getQuantity(exam.id);
          const controlsVisible = showControls[exam.id] || quantity > 0;

          return (
            <div key={exam.id} className="col-12 col-md-6 col-lg-4">
              <div
                className={`card card-e h-100 shadow-sm d-flex flex-row ${
                  exam.comingSoon ? "opacity-50" : ""
                }`}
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

                  {exam.comingSoon ? (
                    <div className="d-flex justify-content-end">
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ width: "100px", cursor: "not-allowed" }}
                        disabled
                      >
                        به‌زودی
                      </button>
                    </div>
                  ) : (
                    <>
                    <div
                      className="d-flex align-items-center gap-2 mt-2 justify-content-end"
                      style={{ minHeight: "32px" }}
                      >
                      <button
                        className="btn btn-primary btn-sm"
                        style={{ width: "100px" }}
                        onClick={() => handleAddClick(exam.id, exam)}
                      >
                        سبد خرید
                      </button>

                      <button
                        className="btn btn-outline-danger btn-sm d-flex align-items-center justify-content-center"
                        onClick={() => handleRemoveClick(exam.id)}
                        disabled={quantity === 0}
                        style={{
                          width: "25px",
                          height: "25px",
                          borderRadius: "6px",
                        }}
                        aria-label="کاهش تعداد"
                      >
                        <FaMinus />
                      </button>

                      <input
                        type="text"
                        dir="rtl"
                        min={0}
                        value={customAmounts[exam.id] ?? 0}
                        onChange={(e) => handleCustomAmountChange(e, exam.id)}
                        className="form-control input-form"
                        style={{
                          width: "44px",
                          height: "25px",
                          textAlign: "center",
                          fontSize: "1rem",
                          borderRadius: "6px",
                          borderColor: "#ced4da",
                        }}
                        aria-label="تعداد"
                      />

                      <button
                        className="btn btn-outline-primary btn-sm d-flex align-items-center justify-content-center"
                        onClick={() => handleAddClick(exam.id, exam)}
                        style={{
                          width: "25px",
                          height: "25px",
                          borderRadius: "6px",
                        }}
                        aria-label="افزایش تعداد"
                      >
                        <FaPlus />
                      </button>
                    </div>
                    <div
                    className="d-flex align-items-center gap-2 mt-2 justify-content-end"
                    style={{ minHeight: "32px" }}
                    >
                    <button
                      className="btn btn-outline btn-sm"
                      style={{ width: "100px" }}
                      // onClick={}
                      >
                      معرفی آزمون
                    </button>
                    <button
                      className="btn btn-outline btn-sm"
                      style={{ width: "100px" }}
                      // onClick={}
                      >
                      گزارش
                    </button>
                  </div>
                      </>
                
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CognitiveMap;
