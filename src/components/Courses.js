"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useCart } from "@/context/CartContext";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import { TbArrowBackUpDouble } from "react-icons/tb";
import CartControls from "./CartControls";
import Link from "next/link";
import { useGlobalUI } from "@/context/GlobalUIContext";

const initialExams = [
  {
    id: 1,
    slug: "iva2",
    title: "IVA2",
    description: "ارزیابی دامنه توجه دیداری و شنیداری",
    price: 500000,
    image: "/images/IVA2.png",
    category: ["تخصصی", "ویژه کلینیک‌ها"],
    desc: "آزمون کامپیوتری IVA-2، روشی حرفه‌ای برای سنجش تمرکز و تشخیص دقیق ADHD بر پایه معیارهای DSM-5",
  },
  {
    id: 2,
    slug: "yemsq",
    title: "YEMSQ",
    description: "طرحواره ناسازگار",
    price: 210000,
    image: "/images/YEMSQ.png",
    category: ["تخصصی", "ویژه کلینیک‌ها"],
    desc: "پرسش‌نامه طرحواره‌های یانگ (YEMSQ)، راهی علمی و دقیق برای شناسایی ریشه‌های فکری و احساسی ناسازگار، کلیک کنید و یک قدم به خودشناسی عمیق‌تر و تغییر پایدار نزدیک‌تر شوید!",
  },
  {
    id: 3,
    slug: "neo",
    title: "NEO",
    description: "شخصیت نئو",
    price: 210000,
    image: "/images/NEO.png",
    category: ["بزرگسالان 16 سال و بزرگتر", "ویژه کلینیک‌ها"],
    desc: "آزمون شخصیت نئو (NEO)، یکی از دقیق‌ترین ابزارهای سنجش شخصیت بر پایه مدل پنج‌عاملی (Big Five) ، کلیک کنید و ابعاد پنهان شخصیتت رو کشف کنید! ",
  },
  {
    id: 4,
    slug: "gardner",
    title: "GARDNER",
    description: "هوش چندگانه گاردنر",
    price: 210000,
    image: "/images/GARDNER.png",
    category: ["ویژه مدارس", "کودک و نوجوان"],
    desc: "آزمون گاردنر، راهی برای کشف نوع هوش غالب تو؛ از منطق تا موسیقی و ارتباطات! کلیک کنید و هوش منحصربه‌فردتون رو بشناسید!",
  },
  {
    id: 5,
    slug: "mmpi",
    title: "MMPI",
    description: "شخصیت مینه سوتا",
    price: 210000,
    image: "/images/MMPI.png",
    category: ["بزرگسالان 16 سال و بزرگتر", "ویژه کلینیک‌ها"],
    desc: "آزمون MMPI، معتبرترین ابزار سنجش شخصیت و اختلالات روانی در روان‌شناسی بالینی ،  کلیک کنید و نگاهی عمیق‌تر به ویژگی‌های درونی‌ خود بندازید!",
  },
  {
    id: 6,
    slug: "sii",
    title: "SII",
    description: "رغبت سنج شغلی و تحصیلی استرانگ",
    price: 210000,
    image: "/images/SII.png",
    category: ["ویژه مدارس", "بزرگسالان 16 سال و بزرگتر"],
    desc: "تست استرانگ SII، ابزاری معتبر برای شناسایی علایق حرفه‌ای و انتخاب مسیر شغلی مناسب، برای آشنایی بیشتر کلیک کنید.",
  },
  {
    id: 7,
    slug: "mcmi",
    title: "MCMI",
    description: "چند محوری میلون ۴",
    price: 210000,
    image: "/images/MCMI.png",
    category: ["بزرگسالان 16 سال و بزرگتر", "تخصصی"],
    desc: "تست میلون ۴، راهی دقیق برای شناخت عمیق شخصیت و وضعیت روانی، کلیک کنید و دیدی تازه به خودتان پیدا کنید!",
  },
  {
    id: 8,
    slug: "holland",
    title: "HOLLAND",
    description: "هالند",
    price: 210000,
    image: "/images/HOLLAND.png",
    category: ["بزرگسالان 16 سال و بزرگتر", "ویژه مدارس"],
    desc: "آزمون هالند، ابزاری معتبر برای شناسایی تیپ شخصیتی شغلی و انتخاب مسیر حرفه‌ای هماهنگ با علایق، کلیک کنید و ببینید چه شغل‌هایی مناسب شخصیت شماست!",
  },
  {
    id: 9,
    slug: "mbti",
    title: "MBTI",
    description: "سنخ‌نمای شخصیتی مایرز-بریگز",
    price: 80000,
    image: "/images/MBTI.png",
    category: ["ویژه مدارس", "بزرگسالان 16 سال و بزرگتر"],
    desc: "تست MBTI نشان می‌دهد چطور فکر می‌کنید، تصمیم می‌گیرید و با دیگران تعامل دارید،  آماده‌ هستین تیپ شخصیتتان را کشف کنید و بهتر با خود و دیگران کنار بیاید؟",
  },
  {
    id: 10,
    slug: "bnq",
    title: "BNQ",
    description: "نیازهای اساسی گلاسر",
    price: 80000,
    image: "/images/BNQ.png",
    category: ["کودک و نوجوان", "ویژه مدارس"],
    desc: "تست گلاسر (BNQ)، ابزاری برای سنجش نیازهای بنیادی انسان بر اساس تئوری انتخاب، کلیک کنید تا بیشتر آشنا شوید!",
  },
  {
    id: 11,
    slug: "caq",
    title: "CAQ",
    description: "اضطراب کتل",
    price: 80000,
    image: "/images/CAQ.png",
    category: ["بزرگسالان 16 سال و بزرگتر", "کودک و نوجوان", "ویژه کلینیک‌ها"],
    desc: "تست اضطراب کتل، ابزاری دقیق برای سنجش اضطراب پنهان و موقعیتی، کلیک کنید و میزان اضطراب را علمی و قابل اعتماد ارزیابی کنید!",
  },
  {
    id: 12,
    slug: "rcpm",
    title: "RCPM",
    description: "هوش ریون کودکان",
    price: 30000,
    image: "/images/RCPM.png",
    category: "کودک و نوجوان",
    desc: "تست هوش ریون، ابزاری استاندارد برای سنجش هوش غیرکلامی و استدلال منطقی، کلیک کنید و توانایی‌های شناختی را به‌صورت دقیق ارزیابی کنید!",
  },
  {
    id: 13,
    slug: "apm",
    title: "APM",
    description: "هوش ریون پیشرفته",
    price: 30000,
    image: "/images/APM.png",
    category: "بزرگسالان 16 سال و بزرگتر",
    desc: "تست ریون، یکی از معتبرترین ابزارهای سنجش هوش غیرکلامی و تفکر انتزاعی، کلیک کنید و با نسخه پیشرفته آن، توانایی‌های شناختی خود را دقیق‌تر بسنجید!",
  },
  {
    id: 14,
    slug: "ept",
    title: "EPT",
    description: "شخصیت کارآفرین",
    price: 80000,
    image: "/images/EPT.png",
    category: ["بزرگسالان 16 سال و بزرگتر", "ویژه مدارس"],
    desc: "تست EPT، ابزاری دقیق برای ارزیابی نحوه پردازش و مدیریت احساسات، کلیک کنید و درک بهتری از هوش هیجانی خود به دست آورید!",
  },
  {
    id: 15,
    slug: "baron",
    title: "BARON",
    description: "هوش هیجانی بار-آن",
    price: 80000,
    image: "/images/BARON.png",
    category: "بزرگسالان 16 سال و بزرگتر",
    desc: "آزمون بارون، ابزاری معتبر برای سنجش هوش هیجانی و مهارت‌های اجتماعی، کلیک کنید و سطح هوش هیجانی خود را کشف کنید!",
  },
  {
    id: 16,
    slug: "cdi",
    title: "CDI",
    description: "افسردگی کودکان و نوجوانان ماریاکواس",
    price: 80000,
    image: "/images/CDI.png",
    category: ["کودک و نوجوان", "ویژه کلینیک‌ها"],
    desc: "پرسشنامه افسردگی کودکان (CDI)، ابزاری معتبر برای شناسایی علائم افسردگی در کودکان و نوجوانان، کلیک کنید و سلامت روان فرزندان را بهتر ارزیابی کنید!",
  },
  {
    id: 17,
    slug: "bdi",
    title: "BDI",
    description: "افسردگی بک ۲",
    price: 80000,
    image: "/images/BDI.jpeg",
    category: "بزرگسالان 16 سال و بزرگتر",
    desc: "پرسشنامه بک (BDI)، ابزار دقیق سنجش شدت افسردگی، کلیک کنید و حال روانی خود را بسنجید!",
  },
  {
    id: 18,
    slug: "moci",
    title: "MOCI",
    description: "وسواس فکری-عملی مادزلی",
    price: 80000,
    image: "/images/MOCI.png",
    category: ["بزرگسالان 16 سال و بزرگتر", ",ویژه کلینیک‌ها"],
    desc: "آزمون MOCI، ابزار تخصصی سنجش وسواس فکری-عملی، کلیک کنید و وسواس خود را ارزیابی کنید!",
  },
];

const staticImages = {
  "تست IVA2": "/images/IVA2.png",
  "تست YEMSQ": "/images/YEMSQ.png",
  "تست NEO": "/images/NEO.png",
  "تست GARDNER": "/images/GARDNER.png",
  "تست MMPI": "/images/MMPI.png",
  "تست SII": "/images/SII.png",
  "تست MCMI": "/images/MCMI.png",
  "تست HOLLAND": "/images/HOLLAND.png",
  "تست MBTI": "/images/MBTI.png",
  "تست BNQ": "/images/BNQ.png",
  "تست CAQ": "/images/CAQ.png",
  "تست RCPM": "/images/RCPM.png",
  "تست APM": "/images/APM.png",
  "تست EPT": "/images/EPT.png",
  "تست BARON": "/images/BARON.png",
  "تست CDI": "/images/CDI.png",
  "تست BDI": "/images/BDI.jpeg",
  "تست MOCI": "/images/MOCI.png",
};

const staticSlugs = {
  "تست IVA2": "iva2",
  "تست YEMSQ": "yemsq",
  "تست NEO": "neo",
  "تست GARDNER": "gardner",
  "تست MMPI": "mmpi",
  "تست SII": "sii",
  "تست MCMI": "mcmi",
  "تست HOLLAND": "holland",
  "تست MBTI": "mbti",
  "تست BNQ": "bnq",
  "تست CAQ": "caq",
  "تست RCPM": "rcpm",
  "تست APM": "apm",
  "تست EPT": "ept",
  "تست BARON": "baron",
  "تست CDI": "cdi",
  "تست BDI": "bdi",
  "تست MOCI": "moci",
};

const staticDescriptions = {};
initialExams.forEach((item) => {
  staticDescriptions[item.slug] = item.desc;
});

// تبدیل اعداد به فارسی
const toPersianDigits = (num) =>
  num.toString().replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

const selectStyle = {
  borderRadius: "0.7rem",
  padding: "0.55rem 1.2rem",
  color: "#222",
  backgroundColor: "#f9f9f9",
  border: "1.5px solid #ccc",
  boxShadow: "inset 0 2px 6px rgba(0,0,0,0.05)",
  fontWeight: "500",
  cursor: "pointer",
  transition: "border-color 0.3s ease, box-shadow 0.3s ease",
  flex: "1 1 120px",
  minWidth: "120px",
  textIndent: "1.5rem",
};

const toggleFlip = (id) => {
  setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
};

// const categories = [
//   "همه",
//   "کودک و نوجوان",
//   "بزرگسالان 16 سال و بزرگتر",
//   "تخصصی",
//   "ویژه مدارس",
//   "ویژه کلینیک‌ها",
// ];

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const Courses = () => {
  const router = useRouter();
  const { cartItems } = useCart();
  const { showLoader, hideLoader, showToast } = useGlobalUI();
  const [flippedCards, setFlippedCards] = useState({});

  const [exams, setExams] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("همه");
  const [loadingExams, setLoadingExams] = useState(false);

  const didFetch = React.useRef(false);

  useEffect(() => {
    if (didFetch.current) return;
    didFetch.current = true;

    const fetchExams = async () => {
      setLoadingExams(true);
      showLoader("در حال دریافت آزمون‌ها...");
      try {
        const token = localStorage.getItem("loginToken");
        const res = await axios.get(`${API_BASE}/public/products/`, {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });

        // const data = res.data?.products?.tests || [];
        // setExams(
        //   data.map((item) => {
        //     const slug = staticSlugs[item.title] || "default-slug";
        //     return {
        //       ...item,
        //       slug,
        //       image: item.image || staticImages[item.title],
        //     };
        //   }),
        // );
        const data = res.data?.products?.tests || [];

        // ← اینجا
        const examsWithSlug = (data || []).map((item) => ({
          ...item,
          slug: item.slug || staticSlugs[item.title] || "default-slug",
          image: item.image || staticImages[item.title],
        }));
        setExams(examsWithSlug);

        showToast("آزمون‌ها با موفقیت بارگذاری شدند", "success");
      } catch (error) {
        console.error(error);
        showToast("خطا در دریافت آزمون‌ها", "danger");
      } finally {
        hideLoader();
        setLoadingExams(false);
      }
    };
    fetchExams();
  }, []);

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // فیلتر بر اساس دسته
  const filteredExams = React.useMemo(() => {
    if (!Array.isArray(exams)) return [];
    if (selectedCategory === "همه") return exams;
    return exams.filter((exam) =>
      Array.isArray(exam.category)
        ? exam.category.includes(selectedCategory)
        : exam.category === selectedCategory,
    );
  }, [exams, selectedCategory]);

  // گرفتن تعداد از سبد
  const getQuantity = (id) => {
    const item = cartItems.find((i) => i.id === id);
    return item ? item.quantity : 0;
  };

  const handleNavigate = (slug) => {
    showLoader("در حال بارگذاری...");
    window.location.href = `https://braintest.ir/tests/${slug}`;
    hideLoader();
  };

  return (
    <div className="container my-4" dir="rtl" style={{ "--bs-gutter-x": "0" }}>
      <h2 className="mb-4 text-center">آزمون‌های روانشناختی</h2>
      {loadingExams && <p className="text-center">در حال دریافت آزمون‌ها...</p>}
      {/* دسته‌بندی‌ها */}
      <div
        className="d-flex justify-content-center overflow-auto gap-2 mb-4 px-2 py-1"
        style={{ scrollbarWidth: "none" }}
      >
        {/* {categories.map((category) => (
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
        ))} */}
      </div>

      {/* لیست آزمون‌ها */}
      <div className="row g-3">
        {filteredExams.length > 0
          ? filteredExams.map((exam, index) => {
              const quantity = getQuantity(exam.id);
              const isFlipped = flippedCards[exam.id] || false;

              // تعیین کلاس پس‌زمینه بر اساس زوج یا فرد بودن اندیس
              const cardBgClass =
                index % 2 === 0 ? "card-bg-light" : "card-bg-dark";

              return (
                <div key={exam.id} className="col-12 col-md-6 col-lg-4">
                  <div className={`flip-card-container ${cardBgClass}`}>
                    <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                      <div
                        className="card card-e h-100 shadow-sm d-flex flex-row"
                        style={{ minHeight: "180px" }}
                      >
                        <img
                          loading="lazy"
                          src={`/images/products/${exam.id}.png` || "/images/logo (2).png"}
                          alt={exam.title}
                          className="img-fluid rounded-circle me-3 align-self-center"
                          style={{
                            width: "100px",
                            height: "100px",
                            objectFit: "cover",
                          }}
                        />
                        <div
                          className="card-body card-w d-flex flex-column justify-content-between"
                          style={{ flex: 1 }}
                        >
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h5 className="card-title fs-6">{exam.title}</h5>
                            </div>
                            <button
                              className="btn btn-sm btn-light ms-1 mt-1"
                              onClick={() => toggleFlip(exam.id)}
                              style={{
                                borderRadius: "12px",
                                color: "#f39c12",
                                fontWeight: "bold",
                                whiteSpace: "nowrap",
                              }}
                            >
                              راهنما
                            </button>
                          </div>
                          <p className="card-text fw-bold small">
                            قیمت: {toPersianDigits(exam.price.toLocaleString())}{" "}
                            تومان
                          </p>
                          <div
                            className="d-flex align-items-center gap-2 mt-2 justify-content-end"
                            style={{ minHeight: "32px" }}
                          >
                            <CartControls item={exam} />
                          </div>
                        </div>
                      </div>

                      <div className="flip-card-back bg-back text-white p-4 rounded">
                        <p className="text-sm text-white">
                          {staticDescriptions[exam.slug] ||
                            staticDescriptions[exam.title] ||
                            "توضیحی برای این آزمون ثبت نشده است."}
                        </p>

                        <button
                          className="btn btn-light btn-sm"
                          style={{ width: "100px" }}
                          onClick={() => handleNavigate(exam.slug)}
                        >
                          معرفی آزمون
                        </button>
                        <button
                          className="btn btn-sm mt-2"
                          onClick={() => toggleFlip(exam.id)}
                          style={{
                            transform: "rotateX(180deg)",
                            transition: "transform 0.6s ease",
                          }}
                        >
                          <TbArrowBackUpDouble size={32} color="#fff" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          : !loadingExams && (
              <p className="text-center">آزمونی برای نمایش وجود ندارد.</p>
            )}
      </div>
    </div>
  );
};

export default Courses;
