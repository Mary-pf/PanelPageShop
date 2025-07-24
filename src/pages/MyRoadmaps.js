"use client";

import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { FiRefreshCcw , FiCopy, FiShare2 } from "react-icons/fi";
import { useLoading } from "@/context/LoadingContext";
import "@/components/cognitiveMap.css";
import DashboardLayout from "@/components/layouts/DashboardLayout";

const MyRoadmaps = () => {
  const router = useRouter();
  const [boughtTests, setBoughtTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flippedCards, setFlippedCards] = useState({});
  const { showLoader, hideLoader } = useLoading();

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

  const [filters, setFilters] = useState({
    q: "",
    filter__profile__is_male: "",
    filter__status: "", // 0-3
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const resolveImage = async (testId) => `/images/${testId}.png`;

  const fetchBoughtTests = async () => {
    setLoading(true);
    showLoader();
    setBoughtTests([]);

    try {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        setLoading(false);
        hideLoader();
        await Swal.fire({
          icon: "info",
          title: "وارد نشده‌اید",
          text: "برای مشاهده آزمون‌های خریداری‌شده، ابتدا وارد شوید.",
          confirmButtonText: "ورود",
        });
        router.push("/login");
        return;
      }

      const query = new URLSearchParams();
      for (const key in filters) {
        if (filters[key] !== "") {
          query.append(key, filters[key]);
        }
      }

      const response = await axios.get(
        `https://api.braintest.ir/v1/roadmap/?${query.toString()}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // اینجا فقط از خود roadmaps استفاده میکنیم، نه test_records
      const roadmaps = response.data?.results?.roadmaps || [];
      if (roadmaps.length === 0) {
        setLoading(false);
        hideLoader();
        await Swal.fire({
          icon: "warning",
          title: "موردی پیدا نشد",
          text: "با این فیلتر چیزی یافت نشد.",
          confirmButtonText: "تأیید",
        });
        return;
      }

      // تبدیل داده‌ها برای نمایش
      const mappedTests = await Promise.all(
        roadmaps.map(async (roadmapItem) => {
          const statusCode = roadmapItem.status;
          const statusTextMap = {
            0: "عدم اشتراک",
            1: "تمام شده",
            2: "آماده انجام",
            3: "در حال انجام",
          };
          const statusText = statusTextMap[statusCode] || "نامشخص";

          return {
            id: roadmapItem.id,
            token: roadmapItem.token,
            slug: roadmapItem.roadmap?.id?.toLowerCase() || roadmapItem.id,
            title: roadmapItem.roadmap?.title || `آزمون ${roadmapItem.id}`,
            description: `وضعیت: ${statusText}`,
            price: 0,
            image: await resolveImage(roadmapItem.id),
            desc: `مناسب برای سنین -`, // اگر این داده نیست، حذف یا مقدار دیگه بذار
            status: statusText,
            smsStatus: roadmapItem.sms ? "ارسال شده" : "ارسال نشده",
            doneDate: null,  // چون داده مربوط به رکورد نیست، این رو null میذاریم
            expireDate: null,
          };
        })
      );

      setBoughtTests(mappedTests);
    } catch (error) {
      console.error("خطا در دریافت آزمون‌ها:", error);
      setBoughtTests([]);
      setLoading(false);
      hideLoader();
      await Swal.fire({
        icon: "error",
        title: "خطا در دریافت داده‌ها",
        text: "مشکلی در ارتباط با سرور رخ داده است. دوباره تلاش کنید.",
        confirmButtonText: "تأیید",
      });
    } finally {
      setLoading(false);
      hideLoader();
    }
  };

  useEffect(() => {
    fetchBoughtTests();
  }, [router]);

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getStatusButton = (test) => {
    const recordId = test.id || test.token;

    const handleShare = async () => {
  try {
    const token = localStorage.getItem("loginToken");
    const res = await axios.get(
      `https://api.braintest.ir/v1/roadmap/share/${test.token}/`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const shareLink = res.data.link;

   await Swal.fire({
  title: "لینک اشتراک‌گذاری",
  html: `
    <div style="direction: ltr; text-align: left; font-family: sans-serif;">

      <div style="position: relative; margin-bottom: 1rem;">
        <button id="closeBtn" aria-label="بستن" style="
  position: absolute;
  top: -30px;
  right: -5px;
  background: #fff;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  color: black;
  // box-shadow: 0 0 4px rgba(0,0,0,0.2);
  transition: background 0.2s ease;
">×</button>


      </div>

      <div style="
        position: relative; 
        display: flex; 
        align-items: center; 
        border: 1px solid #ddd; 
        border-radius: 6px; 
        padding: 8px 40px 8px 12px; 
        font-size: 13px; 
        background-color: #f9f9f9;
        user-select: all;
      ">
        <a href="${shareLink}" target="_blank" rel="noopener noreferrer" style="
          color: #3085d6; 
          text-decoration: underline; 
          white-space: nowrap; 
          overflow: hidden; 
          text-overflow: ellipsis; 
          flex-grow: 1;
        ">
          ${shareLink}
        </a>
        <button id="copyBtn" title="کپی لینک" style="
          position: absolute; 
          right: 8px; 
          background: none; 
          border: none; 
          cursor: pointer; 
          color: #3085d6;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 22px;
          width: 22px;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-clipboard" viewBox="0 0 16 16">
            <path d="M10 1.5v1h1.5a.5.5 0 0 1 0 1H10v1.5a.5.5 0 0 1-1 0V4h-1.5a.5.5 0 0 1 0-1H9v-1a.5.5 0 0 1 1 0z"/>
            <path d="M4 1.5A1.5 1.5 0 0 0 2.5 3v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V3A1.5 1.5 0 0 0 12 1.5H4zm8 1a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5h8z"/>
          </svg>
        </button>
      </div>

      <div style="margin-top: 1.2rem; overflow-x: auto; white-space: nowrap; padding-bottom: 10px;">
        <!-- لیست اپ‌ها برای اشتراک‌گذاری -->
        <button class="share-app" data-app="whatsapp" title="واتساپ" style="all:unset; cursor:pointer; display: inline-block; width: 64px; margin: 0 10px; text-align: center; color: #25D366;">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="currentColor" viewBox="0 0 24 24"><path d="M20.5 3.5c-1.7-1.6-3.9-2-6-1.3-4 1.2-7 5-7 9.7 0 1.7.6 3.2 1.7 4.4l-1.3 4.7 4.7-1.3c1.2 1.2 2.7 1.7 4.4 1.7 4.8 0 8.7-3.7 9.7-7 0-.2 0-.4 0-.6-.7-2.2-1.4-4.4-3-6zm-3.2 11c-.2.4-1.2.7-1.6.7-.4 0-.7 0-1-.3-1.7-1-2.9-2.5-3.3-3-.4-.5-.7-.7-.6-1.1 0-.4.3-.7.5-1 .2-.2.3-.3.5-.3.2 0 .4 0 .6.3.2.2.7.7.9 1.1.2.4.4.5.6.8.3.3.6.2.9 0 .3-.3.5-.5.7-.7.3-.2.2-.4.1-.7-.1-.2-.7-1-1-1.3-.3-.3-.7-.3-1-.3-.4 0-.7 0-1 0-.4 0-.7-.1-1-.3-.3-.1-.6-.5-.8-.8-.2-.4-.2-.9 0-1.3.3-.6 1.1-1.2 2-1.3.6 0 1.3.1 2 .6.5.4.8 1.1 1 1.5.3.8.1 1.8-.6 2.7z"/></svg>
          <div style="font-size: 11px; margin-top: 4px;">واتساپ</div>
        </button>

        <button class="share-app" data-app="telegram" title="تلگرام" style="all:unset; cursor:pointer; display: inline-block; width: 64px; margin: 0 10px; text-align: center; color: #0088cc;">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2c-5.523 0-10 4.477-10 10 0 5.523 4.477 10 10 10 5.522 0 10-4.477 10-10 0-5.523-4.478-10-10-10zm4.6 7.17-1.74 8.22c-.13.56-.44.69-.9.43l-2.5-1.84-1.21 1.16c-.13.13-.24.24-.5.24l.18-2.5 4.56-4.14c.2-.18-.04-.28-.31-.1l-5.64 3.56-2.43-.76c-.53-.17-.54-.53.11-.78l9.53-3.66c.44-.15.83.1.68.76z"/></svg>
          <div style="font-size: 11px; margin-top: 4px;">تلگرام</div>
        </button>

        <button class="share-app" data-app="email" title="ایمیل" style="all:unset; cursor:pointer; display: inline-block; width: 64px; margin: 0 10px; text-align: center; color: #D44638;">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4l-8 5-8-5V6l8 5 8-5z"/></svg>
          <div style="font-size: 11px; margin-top: 4px;">ایمیل</div>
        </button>

        <button class="share-app" data-app="sms" title="پیامک" style="all:unset; cursor:pointer; display: inline-block; width: 64px; margin: 0 10px; text-align: center; color: #008000;">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h16v12H5.17L4 17.17V4zm0 16h12l4 4V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v16l4-4z"/></svg>
          <div style="font-size: 11px; margin-top: 4px;">پیامک</div>
        </button>

        <button class="share-app" data-app="copy" title="کپی" style="all:unset; cursor:pointer; display: inline-block; width: 64px; margin: 0 10px; text-align: center; color: #555;">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="currentColor" viewBox="0 0 16 16"><path d="M10 1.5v1h1.5a.5.5 0 0 1 0 1H10v1.5a.5.5 0 0 1-1 0V4h-1.5a.5.5 0 0 1 0-1H9v-1a.5.5 0 0 1 1 0z"/><path d="M4 1.5A1.5 1.5 0 0 0 2.5 3v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V3A1.5 1.5 0 0 0 12 1.5H4zm8 1a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5h8z"/></svg>
          <div style="font-size: 11px; margin-top: 4px;">کپی</div>
        </button>

        <!-- اینجا می‌تونی اپ‌های بیشتر اضافه کنی -->
      </div>
    </div>
  `,
  showConfirmButton: false,
  showCloseButton: false, // چون خودمون دکمه بستن گذاشتیم
  didOpen: () => {
    const copyBtn = document.getElementById("copyBtn");
    copyBtn?.addEventListener("click", () => {
      navigator.clipboard.writeText(shareLink).then(() => {
        Swal.fire({
          icon: "success",
          title: "کپی شد!",
          text: "لینک در کلیپ‌بورد ذخیره شد.",
          timer: 1500,
          showConfirmButton: false,
        });
      });
    });

    const closeBtn = document.getElementById("closeBtn");
    closeBtn?.addEventListener("click", () => {
      Swal.close();
    });

    // مدیریت اشتراک‌گذاری برای هر اپ:
    document.querySelectorAll(".share-app").forEach((btn) => {
      btn.addEventListener("click", () => {
        const app = btn.getAttribute("data-app");
        let url = "";
        const encodedLink = encodeURIComponent(shareLink);

        switch (app) {
          case "whatsapp":
            url = `https://wa.me/?text=${encodedLink}`;
            break;
          case "telegram":
            url = `https://t.me/share/url?url=${encodedLink}`;
            break;
          case "email":
            url = `mailto:?subject=لینک اشتراک‌گذاری&body=${encodedLink}`;
            break;
          case "sms":
            url = `sms:?body=${encodedLink}`;
            break;
          case "copy":
            navigator.clipboard.writeText(shareLink).then(() => {
              Swal.fire({
                icon: "success",
                title: "کپی شد!",
                text: "لینک در کلیپ‌بورد ذخیره شد.",
                timer: 1500,
                showConfirmButton: false,
              });
            });
            return; // از اینجا خارج شویم چون کاری انجام شد
          default:
            return;
        }

        window.open(url, "_blank");
      });
    });
  },
});


  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "خطا",
      text: "مشکلی در دریافت لینک رخ داد.",
    });
  }
};

    if (test.status === "تمام شده") {
      return (
        <div className="d-flex gap-2 flex-wrap">
        <Link
  href={`/record/${recordId}?token=${test.token}`}
          className="btn btn-success btn-sm text-light"
          style={{ whiteSpace: "nowrap" }}
        >
          مشاهده گزارش
        </Link>

        <button
          className="btn btn-secondary text-white btn-sm d-flex align-items-center gap-1"
          onClick={handleShare}
        >
          <FiShare2 />
          اشتراک‌گذاری
        </button>
      </div>
       

      );
    } else if (test.status === "آماده انجام" || test.status === "در حال انجام") {
      return (
        <Link
          href={`/record/${recordId}?token=${test.token}`}
          className="btn btn-dark btn-sm text-light"
        >
          شروع آزمون
        </Link>
      );
    } else {
      return (
        <button
          className="btn btn-danger btn-sm"
          disabled
          style={{ width: "100px" }}
        >
          پایان اشتراک
        </button>
      );
    }
  };

  if (loading)
    return <p className="text-center mt-5"> ... در حال بارگذاری نقشه شناخت</p>;

  return (
    <DashboardLayout>
      <div className="container py-4" dir="rtl">
        <div
          className="mb-4 px-4 py-3 rounded-4 text-center d-flex justify-content-center mx-auto w-25"
          style={{
            transition: "all 0.3s ease",
            display: "inline-block",
            textAlign: "center",
            width: "30vw",
            boxShadow: "inset -4px 2px 55px 18px rgba(224, 224, 229, 1)",
          }}
        >
          <h4 className="fw-bold mb-0" style={{ color: "#2c3e50" }}>
            نقشه‌های شناخت من
          </h4>
        </div>

        {/* فیلترها */}
        <div
          className="mb-4"
          style={{ maxWidth: "100%", padding: "0 1rem", margin: "0 auto" }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1.5rem",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {/* جستجو */}
            <div style={{ flex: "1 1 280px" }}>
              <input
                type="text"
                className="form-control"
                name="q"
                value={filters.q}
                onChange={handleFilterChange}
                placeholder="جستجو"
                style={{
                  width: "100%",
                  borderRadius: "0.8rem",
                  padding: "0.5rem 0.6rem",
                  fontSize: "1.1rem",
                  boxShadow: "0 6px 12px rgba(0,0,0,0.12)",
                  border: "1px solid #ddd",
                  transition: "box-shadow 0.3s ease, border-color 0.3s ease",
                  backgroundColor: "#fff",
                  color: "#333",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 8px 16px rgba(0,123,255,0.3)";
                  e.currentTarget.style.borderColor = "#007bff";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.boxShadow = "0 6px 12px rgba(0,0,0,0.12)";
                  e.currentTarget.style.borderColor = "#ddd";
                }}
              />
            </div>

            {/* فیلترها */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "1rem",
                justifyContent: "center",
                flex: "1 1 280px",
              }}
            >
              {/* جنسیت */}
              <select
                className="form-select"
                name="filter__profile__is_male"
                value={filters.filter__profile__is_male}
                onChange={handleFilterChange}
                style={selectStyle}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#007bff";
                  e.currentTarget.style.boxShadow = "0 0 6px #007bff";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#ccc";
                  e.currentTarget.style.boxShadow =
                    "inset 0 2px 6px rgba(0,0,0,0.05)";
                }}
              >
                <option value="">جنسیت</option>
                <option value="true">مرد</option>
                <option value="false">زن</option>
              </select>

              {/* وضعیت */}
              <select
                name="filter__status"
                value={filters.filter__status}
                onChange={handleFilterChange}
                style={selectStyle}
              >
                <option value="">وضعیت</option>
                <option value="0">عدم اشتراک</option>
                <option value="1">تمام شده</option>
                <option value="2">آماده انجام</option>
                <option value="3">در حال انجام</option>
              </select>
            </div>

            {/* دکمه‌ها */}
            <div
              style={{
                display: "flex",
                gap: "1rem",
                flexWrap: "wrap",
                justifyContent: "center",
                flex: "1 1 280px",
              }}
            >
              <button
                className="btn btn-primary fw-semibold px-5"
                onClick={fetchBoughtTests}
                style={{
                  borderRadius: "0.75rem",
                  color: "white",
                  paddingBlock: "0.6rem",
                  paddingInline: "3rem",
                  fontSize: "1.05rem",
                  boxShadow: "0 3px 8px rgba(0, 123, 255, 0.5)",
                }}
              >
                جستجو
              </button>

              <button
                className="btn btn-outline-light d-flex align-items-center gap-2 fw-semibold"
                onClick={() =>
                  setFilters({ q: "", filter__profile__is_male: "", filter__status: "" })
                }
                title="ریست فیلترها"
                type="button"
                style={{
                  borderRadius: "0.75rem",
                  borderColor: "rgba(255, 255, 255, 0.8)",
                  color: "white",
                  padding: "0.6rem 1.8rem",
                  fontSize: "1.05rem",
                  backdropFilter: "blur(10px)",
                  boxShadow: "0 3px 8px rgba(255, 255, 255, 0.25)",
                }}
              >
                <FiRefreshCcw size={22} />
                <span>ریست فیلتر</span>
              </button>
            </div>
          </div>
        </div>

        <div className="row g-3">
          {boughtTests.map((test, index) => {
            const key = test.token || `${test.id}-${index}`;
            const isFlipped = flippedCards[test.id] || false;

            return (
              <div key={key} className="col-md-6 col-lg-4">
                <div className="flip-card-container">
                  <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                    {/* جلو کارت */}
                    <div
                      className="card h-100 rounded-3 d-flex flex-row flip-card-front"
                      style={{
                        minHeight: "180px",
                        background: "rgba(255, 255, 255, 0.25)",
                        backdropFilter: "blur(12px)",
                        WebkitBackdropFilter: "blur(12px)",
                        border: "1px solid rgba(255, 255, 255, 0.2)",
                      }}
                    >
                      {/* تصویر اگر خواستی فعالش کن */}
                      {/* {test.image && (
                        <img
                          src={test.image}
                          alt={test.title}
                          className="img-fluid rounded-circle me-4 align-self-center"
                          style={{
                            width: "100px",
                            height: "100px",
                            objectFit: "cover",
                          }}
                          loading="lazy"
                        />
                      )} */}
                      <div className="card-body d-flex flex-column justify-content-between">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h5 className="card-title fs-6 mb-1">{test.title}</h5>
                            {/* توضیح حذف شده، در صورت نیاز اضافه کن */}
                          </div>
                          <button
                            className="btn btn-sm btn-light ms-1 mt-1"
                            style={{
                              borderRadius: "12px",
                              color: "#f39c12",
                              fontWeight: "bold",
                              minWidth: "60px",
                              padding: "0.25rem 0.5rem",
                              fontSize: "0.8rem",
                              whiteSpace: "nowrap",
                            }}
                            onClick={() => toggleFlip(test.id)}
                          >
                            راهنما
                          </button>
                        </div>

                        <div className="mb-2">
                          <p className="mb-1 small">
                            <strong>وضعیت آزمون: </strong>
                            <span
                              className={`badge rounded-pill ${
                                test.status === "تمام شده"
                                  ? "bg-success"
                                  : test.status === "در حال انجام"
                                  ? "bg-warning text-dark"
                                  : "bg-secondary"
                              }`}
                            >
                              {test.status}
                            </span>
                          </p>
                          <p className="mb-1 small">
                            <strong>وضعیت پیامک: </strong>
                            <span className="badge bg-white text-dark">
                              {test.smsStatus || "نامشخص"}
                            </span>
                          </p>
                          {test.doneDate && (
                            <p className="mb-1 small">
                              <strong>تاریخ انجام: </strong>
                              {test.doneDate}
                            </p>
                          )}
                          {test.expireDate && (
                            <p className="mb-1 small">
                              <strong>تاریخ انقضا: </strong>
                              {test.expireDate}
                            </p>
                          )}
                        </div>

                        <div className="d-flex align-items-center gap-2 mt-2 justify-content-end">
                          {getStatusButton(test)}
                        </div>
                      </div>
                    </div>

                    {/* پشت کارت */}
                    <div
                      className="flip-card-back p-4 rounded text-white"
                      style={{
                        background: "rgba(82, 121, 111, 0.35)",
                        backdropFilter: "blur(20px)",
                        WebkitBackdropFilter: "blur(20px)",
                        border: "1px solid rgba(255, 255, 255, 0.15)",
                      }}
                    >
                      <p className="mb-3" style={{ fontSize: "13px" }}>
                        <strong>{test.desc ?? "توضیحات وجود ندارد."}</strong>
                      </p>

                      <Link href={`/tests/${test.slug}`} className="btn btn-light btn-sm">
                        معرفی آزمون
                      </Link>

                      <button
                        className="btn btn-sm mt-2 btn-outline-light"
                        onClick={() => toggleFlip(test.id)}
                      >
                        بازگشت
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MyRoadmaps;
