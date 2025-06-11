import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { FaPlus, FaMinus } from "react-icons/fa";

const initialExams = [
  {
    id: 1,
    title: "IVA2",
    description: "ارزیابی دامنه توجه دیداری و شنیداری",
    price: 500000,
    image: "/images/IVA2.png",
  },
  {
    id: 2,
    title: "YEMSQ",
    description: "طرحواره ناسازگار",
    price: 210000,
    image: "/images/YEMSQ.png",
  },
  {
    id: 3,
    title: "NEO",
    description: "شخصیت نئو",
    price: 210000,
    image: "/images/NEO.png",
  },
  {
    id: 4,
    title: "GARDNER",
    description: "هوش چندگانه گاردنر",
    price: 210000,
    image: "/images/GARDNER.png",
  },
  {
    id: 5,
    title: "MMPI",
    description: "شخصیت مینه سوتا",
    price: 210000,
    image: "/images/MMPI.png",
  },
  {
    id: 6,
    title: "SII",
    description: "رغبت سنج شغلی و تحصیلی استرانگ",
    price: 210000,
    image: "/images/SII.png",
  },
  {
    id: 7,
    title: "MCMI",
    description: "چند محوری میلون ۴",
    price: 210000,
    image: "/images/MCMI.png",
  },
  {
    id: 8,
    title: "HOLLAND",
    description: "هالند",
    price: 210000,
    image: "/images/HOLLAND.png",
  },
  {
    id: 9,
    title: "MBTI",
    description: "سنخ‌نمای شخصیتی مایرز-بریگز",
    price: 80000,
    image: "/images/MBTI.png",
  },
  {
    id: 10,
    title: "BNQ",
    description: "نیازهای اساسی گلاسر",
    price: 80000,
    image: "/images/BNQ.png",
  },
  {
    id: 11,
    title: "CAQ",
    description: "اضطراب کتل",
    price: 80000,
    image: "/images/CAQ.png",
  },
  {
    id: 12,
    title: "RCPM",
    description: "هوش ریون کودکان",
    price: 30000,
    image: "/images/RCPM.png",
  },
  {
    id: 13,
    title: "APM",
    description: "هوش ریون پیشرفته",
    price: 30000,
    image: "/images/APM.png",
  },
  {
    id: 14,
    title: "EPT",
    description: "شخصیت کارآفرین",
    price: 80000,
    image: "/images/EPT.png",
  },
  {
    id: 15,
    title: "BARON",
    description: "هوش هیجانی بار-آن",
    price: 80000,
    image: "/images/BARON.png",
  },
  {
    id: 16,
    title: "CDI",
    description: "افسردگی کودکان و نوجوانان ماریاکواس",
    price: 80000,
    image: "/images/CDI.png",
  },
  {
    id: 17,
    title: "BDI",
    description: "افسردگی بک ۲",
    price: 80000,
    image: "/images/BDI.jpeg",
  },
  {
    id: 18,
    title: "MOCI",
    description: "وسواس فکری-عملی مادزلی",
    price: 80000,
    image: "/images/MOCI.png",
  },
];


const toPersianDigits = (num) =>
  num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const Courses = () => {
  const { cartItems, addToCart, removeFromCart, updateQuantity } = useCart();
  const [showControls, setShowControls] = useState({});
  const [customAmounts, setCustomAmounts] = useState({});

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

  return (
    <div className="container my-4" dir="rtl">
      <h2 className="mb-4">آزمون‌های روانشناسی</h2>
      <div className="row g-3">
        {initialExams.map((exam) => {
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
                        width: "20px",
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
                      className="form-control"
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
