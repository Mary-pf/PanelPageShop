"use client";

import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import {
  FiRefreshCcw,
  FiShare2,
  FiSearch,
  FiFilter,
  FiX,
} from "react-icons/fi";
import { useLoading } from "@/context/LoadingContext";
// import "@/components/cognitiveMap.css";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import "bootstrap/dist/css/bootstrap.min.css";
import { IoIosArrowRoundForward } from "react-icons/io";
import { TbArrowBackUpDouble } from "react-icons/tb";
// import { useGlobalUI } from "@/context/GlobalUIContext";
// import "./sweetAlert.css"
import NameAgeGenderToggle from "@/pages/NameAgeGenderToggle";


import { useRef } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
const MyRoadmaps = () => {
  const router = useRouter();
  const [localLoading, setLocalLoading] = useState(false);
  const [roadmaps, setRoadmaps] = useState([]);
  const [boughtTests, setBoughtTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flippedCards, setFlippedCards] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const { showLoader, hideLoader } = useLoading() || {};
  // const { showLoader, hideLoader, showToast } = useGlobalUI();
  const [searchValue, setSearchValue] = useState("");
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [roadmapOptions, setRoadmapOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const pageRadius = 2;
  const [totalRecords, setTotalRecords] = useState(0);
  const [nextPageUrl, setNextPageUrl] = useState(null);
  const [prevPageUrl, setPrevPageUrl] = useState(null);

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
    filter__status: "",
    filter__roadmap__id: "",
  });

  const handleSearchInputChange = (e) => {
    setSearchValue(e.target.value);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = () => {
    setFilters((prev) => ({
      ...prev,
      q: searchValue,
    }));
    fetchBoughtTests(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  const resolveImage = async (testId) => `/images/${testId}.png`;

  const fetchBoughtTests = async (showGlobalLoader = true) => {
    if (showGlobalLoader) {
  setLoading(true);
  showLoader();
} else {
  setLocalLoading(true);
}    // setBoughtTests([]);

    try {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        await Swal.fire({
          icon: "info",
          title: "وارد نشده‌اید",
          text: "برای مشاهده آزمون‌های خریداری‌شده، ابتدا وارد شوید.",
          confirmButtonText: "ورود",
        });
        router.push("/");
        return;
      }

      const query = new URLSearchParams();
      for (const key in filters) {
        if (filters[key] !== "") query.append(key, filters[key]);
      }

      const response = await axios.get(
        `${API_BASE}
/roadmap/?${query.toString()}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // page management
      setTotalRecords(response.data.count || 0);
      setTotalPages(
        Math.max(1, Math.ceil((response.data.count || 0) / pageSize)),
      );

      const { results } = response.data;
      const roadmaps = [
        ...(results.roadmaps || []),
        ...(results.roadmaps_filter || []),
      ];
      setRoadmaps(roadmaps);

      if (roadmaps.length === 0) {
        if (
          filters.q ||
          filters.filter__profile__is_male ||
          filters.filter__is_finished ||
          filters.filter__roadmap__id
        ) {
          Swal.fire({
            icon: "info",
            title: "نتیجه‌ای یافت نشد",
            text: "آزمونی مطابق فیلتر یا جستجوی شما پیدا نشد.",
            confirmButtonText: "تأیید",
            width: "390px",
          });
        } else {
          Swal.fire({
            icon: "warning",
            title: "!هیچ آزمونی خریداری نشده",
            text: "برای مشاهده آزمون‌ها خرید آزمون را کلیک کنید",
            confirmButtonText: "خرید آزمون",
            showCancelButton: true,
            cancelButtonText: "برگشت",
            reverseButtons: true,
            width: "390px",
          }).then(({ isConfirmed }) => {
            if (isConfirmed) router.push("/shop");
          });
        }
        return;
      }

      const mappedTests = await Promise.all(
        roadmaps.map(async (roadmapItem) => {
          const roleProfile = roadmapItem.roles?.[0]?.profile;

          const statusTextMap = {
            0: "عدم اشتراک",
            1: "تمام شده",
            2: "آماده انجام",
            3: "در حال انجام",
          };
          const statusNumber = Number(roadmapItem.status);
          const statusText = statusTextMap[statusNumber] || "نامشخص";

          const lastTestRecord =
            roadmapItem.test_records?.[roadmapItem.test_records.length - 1];
          const testStatus = lastTestRecord?.is_finished
            ? "انجام‌شده"
            : lastTestRecord
              ? "در حال انجام"
              : "در انتظار";

          const doneDate = lastTestRecord?.submit_on
            ? new Date(lastTestRecord.submit_on).toLocaleDateString("fa-IR")
            : null;

          // وضعیت پیامک با شماره و تاریخ ارسال
          let smsStatus = "پیامک ارسال نشده";
          if (roadmapItem.sms?.mobile) {
            smsStatus = `پیامک به شماره ${roadmapItem.sms.mobile} ارسال شد`;
            if (roadmapItem.sms.send_date) {
              const sendDate = new Date(
                roadmapItem.sms.send_date,
              ).toLocaleString("fa-IR", { timeZone: "Asia/Tehran" });
              smsStatus += ` در تاریخ ${sendDate}`;
            }
          }

          return {
            id: roadmapItem.id,
            token: roadmapItem.token,
            slug: roadmapItem.roadmap?.id?.toLowerCase() || roadmapItem.id,
            title:
              roadmapItem.roadmap?.title ||
              roadmapItem.title ||
              `آزمون ${roadmapItem.id}`,
            description: `وضعیت: ${statusText}`,
            price: 0,
            image: await resolveImage(
              roadmapItem.roadmap?.id || roadmapItem.id,
            ),
            desc: `مناسب برای سنین ${roleProfile?.age ?? "-"} سال`,
            status: statusText,
            smsStatus,
            doneDate,
            expireDate: null,
            authRequired: roadmapItem.auth_required ?? false,
            isFinished: roadmapItem.is_finished ?? false,
            inSmsSendingWaitlist: roadmapItem.in_sms_sending_waitlist ?? false,
            roles:
              roadmapItem.roles?.map((r) => ({
                title: r.title,
                profile: {
                  name: r.profile?.name ?? "-",
                  mobile: r.profile?.mobile ?? "-",
                  age: r.profile?.age ?? null,
                  isMale: r.profile?.is_male ?? null,
                },
              })) || [],
            testRecords:
              roadmapItem.test_records?.map((tr) => ({
                token: tr.token,
                submitOn: tr.submit_on
                  ? new Date(tr.submit_on).toLocaleDateString("fa-IR")
                  : null,
                isFinished: tr.is_finished,
                test: {
                  id: tr.test?.id ?? "-",
                  minAge: tr.test?.min_age ?? null,
                  maxAge: tr.test?.max_age ?? null,
                  genderPermission: tr.test?.gender_permission ?? null,
                },
                role: tr.role ?? null,
              })) || [],
            createDate: roadmapItem.create
              ? new Date(roadmapItem.create).toLocaleDateString("fa-IR")
              : null,
          };
        }),
      );

      setBoughtTests(mappedTests);
    } catch (error) {
      console.error("خطا در دریافت آزمون‌ها:", error);
      setBoughtTests([]);
      await Swal.fire({
        icon: "error",
        title: "خطا در دریافت داده‌ها",
        text: "مشکلی در ارتباط با سرور رخ داده است.",
        confirmButtonText: "تأیید",
      });
    } finally {
      setLoading(false);
      hideLoader();
    }
  };

  useEffect(() => {
    const fetchRoadmaps = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        if (!token) return;

        const { data } = await axios.get(
          `${API_BASE}
/roadmap/`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const list = Array.isArray(data.results?.roadmaps)
          ? data.results.roadmaps
          : [];

        console.log("list to map:", list);

        const options = list.map((item) => ({
          id: item.roadmap.id,
          title: item.roadmap.title,
        }));

        console.log("options to set:", options);
        setRoadmapOptions(options);
      } catch (err) {
        console.error(err);
      }
    };

    fetchRoadmaps();
  }, []);

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };
  
useEffect(() => {
  fetchBoughtTests(true);
}, [page, filters]);


  const handleBulkPaste = () => {
    router.push("/sendSmsRoadmap");
  };

  const getStatusButton = (test) => {
    const handleShare = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        const res = await axios.get(
          `${API_BASE}
/roadmap/share/${test.token}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const shareLink = res.data.link;

        await Swal.fire({
          title: "",
          html: `
          <div style="padding: 20px; direction: rtl; text-align: center; font-family: inherit;">
            <h3 style="margin-bottom: 20px;">اشتراک‌گذاری با...</h3>
            <div style="display: flex; justify-content: center; flex-wrap: wrap; gap: 16px; margin-bottom: 20px;">
              ${[
                {
                  app: "whatsapp",
                  color: "#25D366",
                  label: "واتساپ",
                  icon: "bi bi-whatsapp",
                },
                {
                  app: "telegram",
                  color: "#0088cc",
                  label: "تلگرام",
                  icon: "bi bi-telegram",
                },
                {
                  app: "email",
                  color: "#D44638",
                  label: "ایمیل",
                  icon: "bi bi-envelope-fill",
                },
                {
                  app: "sms",
                  color: "#4CAF50",
                  label: "پیامک",
                  icon: "bi bi-chat-dots-fill",
                },
              ]
                .map(
                  ({ app, color, label, icon }) => `
                <button class="share-btn" data-app="${app}" style="
                  all: unset;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  cursor: pointer;
                  width: 70px;
                ">
                  <div style="
                    background-color: ${color}20;
                    color: ${color};
                    width: 50px;
                    height: 50px;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 24px;
                    box-shadow: 0 1px 4px rgba(0,0,0,0.1);
                    transition: transform 0.2s;
                  ">
                    <i class="${icon}" style="font-size: 30px;"></i>
                  </div>
                  <div style="margin-top: 6px; font-size: 12px;">${label}</div>
                </button>
              `,
                )
                .join("")}
            </div>

            <div style="font-size: 13px; color: #888;">یا لینک زیر را کپی کنید:</div>
            <div style="margin-top: 10px; display: flex; align-items: center; justify-content: center; gap: 8px; direction: ltr;">
              <input id="copyInput" type="text" value="${shareLink}" readonly style="width: 250px; padding: 6px; border-radius: 6px; border: 1px solid #ccc; font-size: 13px;" />
              <button id="copyBtn" style="padding: 6px 10px; background-color: #3085d6; color: white; border: none; border-radius: 6px; font-size: 13px;">کپی</button>
            </div>

            <button id="closeModalBtn" style="margin-top: 25px; padding: 8px 20px; font-size: 14px; background-color: #ccc; color: #333; border: none; border-radius: 6px; cursor: pointer;">
              بستن
            </button>
          </div>
        `,
          showConfirmButton: false,
          customClass: { popup: "share-modal-popup" },
          didOpen: () => {
            document
              .getElementById("copyBtn")
              ?.addEventListener("click", () => {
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

            document
              .getElementById("closeModalBtn")
              ?.addEventListener("click", () => Swal.close());

            document.querySelectorAll(".share-btn").forEach((btn) => {
              const app = btn.getAttribute("data-app");
              btn.addEventListener("click", () => {
                const encoded = encodeURIComponent(shareLink);
                let url = "";
                switch (app) {
                  case "whatsapp":
                    url = `https://wa.me/?text=${encoded}`;
                    break;
                  case "telegram":
                    url = `https://t.me/share/url?url=${encoded}`;
                    break;
                  case "email":
                    url = `mailto:?subject=اشتراک‌گذاری لینک&body=${encoded}`;
                    break;
                  case "sms":
                    url = `sms:?body=${encoded}`;
                    break;
                }
                if (url) window.open(url, "_blank");
              });
            });
          },
        });
      } catch (error) {
        console.error("خطا در دریافت لینک:", error);

        let message = "مشکلی در دریافت لینک رخ داد.";
        if (error.response?.data?.detail) {
          message = error.response.data.detail;
        } else if (error.message) {
          message = error.message;
        }

        Swal.fire({
          icon: "error",
          title: "خطا",
          text: message,
          confirmButtonText: "تأیید",
          width: "400px",
        });
      }
    };

    if (test.status === "تمام شده") {
      return (
        <div
          className="d-flex align-items-center justify-content-end"
          style={{ gap: "0.5rem", flexWrap: "nowrap", overflowX: "auto" }}
        >
          <Link
            href={`/record/result/${test.token}`}
            className="btn btn-success btn-sm text-light"
            style={{ whiteSpace: "nowrap", minWidth: "110px", flexShrink: 0 }}
          >
            مشاهده گزارش
          </Link>

          <button
            className="btn btn-secondary text-white btn-sm d-flex align-items-center gap-1"
            onClick={handleShare}
            style={{ whiteSpace: "nowrap", minWidth: "110px", flexShrink: 0 }}
          >
            <FiShare2 /> اشتراک‌گذاری
          </button>
        </div>
      );
    } else if (test.status === "آماده انجام") {
      return (
        <div
          className="d-flex align-items-center justify-content-end"
          style={{
            gap: "0.5rem",
            flexWrap: "nowrap",
            overflowX: "auto",
          }}
        >
          <Link
            href={`/record/${test.id}?token=${test.token}`}
            className="btn btn-dark btn-sm text-light"
            style={{
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            شروع آزمون
          </Link>
          <button
            className="btn btn-secondary text-white btn-sm d-flex align-items-center gap-1"
            style={{
              whiteSpace: "nowrap",
              minWidth: "110px",
              flexShrink: 0,
            }}
            onClick={async () => {
              try {
                const { isConfirmed } = await Swal.fire({
                  title: "بازگشت به کیف پول",
                  text: "با بازگشت به کیف پول، مبلغ کسری بین 2 تا 5 هزار تومان اعمال می‌شود و باقی‌مانده مسترد خواهد شد.",
                  icon: "warning",
                  showCancelButton: true,
                  confirmButtonText: "تأیید",
                  cancelButtonText: "انصراف",
                });

                if (!isConfirmed) return;

                const token = localStorage.getItem("loginToken");
                if (!token) throw new Error("توکن ورود یافت نشد");

                await axios.post(
                  `${API_BASE}
/roadmap/rollback/${test.token}/`,
                  {},
                  { headers: { Authorization: `Bearer ${token}` } },
                );

                Swal.fire({
                  icon: "success",
                  title: "عملیات موفق",
                  html: `<p>هزینه نقشه شناخت به کیف پول شما مسترد گردید.</p>`,
                  timer: 2000,
                  showConfirmButton: false,
                });

                // بازگشت به صفحه کیف پول بعد از 2 ثانیه
                // setTimeout(() => router.push("/wallet"), 2000);
              } catch (error) {
                console.error(error);
                Swal.fire({
                  icon: "error",
                  title: "خطا",
                  text:
                    error.response?.data?.message ||
                    error.message ||
                    "عملیات با مشکل مواجه شد.",
                });
              }
            }}
          >
            بازگشت به کیف پول
          </button>
        </div>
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
      return <p className="text-center mt-5">در حال بارگذاری نقشه شناخت‌ها ...</p>;


  // useEffect(() => {
  //   showLoader?.("در حال دریافت نقشه شناخت‌های من...");
  //   fetchBoughtTests().finally(() => hideLoader?.());
  // }, []);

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
            // backgroundImage: "url('/images/Aesthetic wallpaper for phone.jpeg')"
          }}
        >
          <h4 className="fw-bold mb-0" style={{ color: "#2c3e50" }}>
            نقشه‌های شناخت من
          </h4>
        </div>
      </div>
      {/* فیلترها */}
      <div
        className="container py-4 d-flex"
        dir="rtl"
        style={{ maxWidth: "1180px" }}
      >
        {/* سایدبار فیلترها */}
        {showFilters && (
          <div
            className="border rounded-3 p-3 shadow-sm animate__animated"
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)",
              borderRadius: "1rem",
              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
              border: "1px solid rgba(255, 255, 255, 0.25)",

              width: "250px",
              position: "sticky",
              top: "1rem",
              marginLeft: "1rem",
              flexShrink: 0,
              zIndex: 10,
            }}
          >
            <button
              className="btn btn-outline-danger mb-3 w-100"
              onClick={() =>
                setFilters({
                  q: "",
                  filter__profile__is_male: "",
                  filter__is_finished: "",
                  filter__roadmap__id: "",
                })
              }
            >
              حذف فیلترها
            </button>

            <select
              name="filter__profile__is_male"
              value={filters.filter__profile__is_male}
              onChange={handleFilterChange}
              className="form-select mb-3"
              style={{ borderRadius: "0.7rem" }}
            >
              <option value="">جنسیت</option>
              <option value="true">مرد</option>
              <option value="false">زن</option>
            </select>

            <select
              name="filter__is_finished"
              value={filters.filter__is_finished}
              onChange={handleFilterChange}
              className="form-select mb-3"
              style={{ borderRadius: "0.7rem" }}
            >
              <option value="">وضعیت</option>
              <option value="true">تمام شده</option>
              <option value="false">در حال انجام</option>
            </select>

            <select
              name="filter__roadmap__id"
              value={filters.filter__roadmap__id}
              onChange={handleFilterChange}
              className="form-select mb-3"
              style={selectStyle}
            >
              <option key="all-roadmaps" value="">
                نوع نقشه‌ها
              </option>
              {roadmapOptions.length === 0 ? (
                <option key="loading" disabled>
                  در حال بارگذاری…
                </option>
              ) : (
                roadmapOptions.map((rm) => (
                  <option key={rm.id} value={rm.id}>
                    {rm.title}
                  </option>
                ))
              )}
            </select>

            <button
              className="btn btn-primary px-4 w-100"
              onClick={fetchBoughtTests}
              style={{ borderRadius: "0.75rem", padding: "0.5rem 3.5rem" }}
            >
              اعمال فیلتر
            </button>
          </div>
        )}

        <div style={{ flex: 1 }}>
          {/* بخش اصلی جستجو و لیست */}
          <div
            className="mb-4 px-4 py-3 rounded-4 mx-auto"
            style={{
              flex: 1,
              width: "100%",
              background: "rgba(255, 255, 255, 0.15)",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)",
              borderRadius: "1rem",
              boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
            }}
          >
            {/* نوار بالای جستجو و دکمه‌ها */}
            <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-3 filters-actions">
              <button
                className="btn btn-outline-dark d-flex align-items-center gap-1"
                onClick={() => setShowFilters(!showFilters)}
                style={{ borderRadius: "0.75rem", padding: "0.5rem 1.5rem" }}
                aria-label={showFilters ? "بستن فیلترها" : "نمایش فیلترها"}
              >
                {showFilters ? <FiX /> : <FiFilter />}
                فیلترها
              </button>

              <button
                className="btn btn-outline-dark d-flex align-items-center gap-1"
                style={{ borderRadius: "0.75rem", padding: "0.5rem 1.5rem" }}
                onClick={handleBulkPaste}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                >
                  <path
                    fill="#000"
                    d="M1.724 1.053a.5.5 0 0 0-.714.545l1.403 4.85a.5.5 0 0 0 .397.354l5.69.953c.268.053.268.437 0 .49l-5.69.953a.5.5 0 0 0-.397.354l-1.403 4.85a.5.5 0 0 0 .714.545l13-6.5a.5.5 0 0 0 0-.894z"
                    strokeWidth="0.5"
                    stroke="#000"
                  />
                </svg>{" "}
                ارسال آزمون
              </button>

              <div className="position-relative" style={{ flex: "1 1 280px" }}>
                <input
                  type="text"
                  name="q"
                  value={searchValue}
                  onChange={handleSearchInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder="جستجو بر اساس عنوان آزمون"
                  className="form-control pe-5"
                  style={{
                    borderRadius: "0.8rem",
                    padding: "0.6rem 1rem",
                    fontSize: "1rem",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
                  }}
                />
                <FiSearch
                  style={{
                    position: "absolute",
                    top: "50%",
                    right: "1rem",
                    transform: "translateY(-50%)",
                    color: "#888",
                  }}
                />
              </div>

              <button
                className="btn btn-primary px-4"
                onClick={handleSearch}
                style={{ borderRadius: "0.75rem", padding: "0.5rem 3.5rem" }}
              >
                جستجو
              </button>
            </div>
          </div>

          {/* لیست آزمون‌ها */}
          <div
            className={`row g-3 ${
              showFilters
                ? "row-cols-1 row-cols-md-2"
                : "row-cols-1 row-cols-md-3"
            }`}
          >
            {boughtTests.map((test, index) => {
              const key = test.token || `${test.id}-${index}`;
              const isFlipped = flippedCards[test.id] || false;

              return (
                <div key={key} className="col">
                  <div className="flip-card-container">
                    <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                      {/* جلو کارت */}
                      <div
                        className="card h-100 rounded-3 d-flex flex-row flip-card-front"
                        style={{
                          minHeight: "240px",
                          background: "rgba(255, 255, 255, 0.25)",
                          backdropFilter: "blur(12px)",
                          WebkitBackdropFilter: "blur(12px)",
                          border: "1px solid rgba(255, 255, 255, 0.2)",
                        }}
                      >
                        {test.image && (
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
                        )}

                        <div className="card-body d-flex flex-column justify-content-between">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h5 className="card-title fs-6 mb-1">
                                {test.title}
                              </h5>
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

                          {/* بقیه کارت */}
                          <div className="mb-2">
                            <p className="mb-1 small">
                              <strong>وضعیت آزمون: </strong>
                              <span
                                className={`badge rounded-pill ${
                                  test.status === "انجام‌شده"
                                    ? "bg-success"
                                    : test.status === "در انتظار"
                                      ? "bg-warning text-dark"
                                      : "bg-secondary"
                                }`}
                              >
                                {test.status}
                              </span>
                            </p>
                            <p className="mb-2 small">
                              <strong>وضعیت پیامک: </strong>
                              <span className="badge sms-badge d-block">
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

                            {/* نام، سن، جنسیت با قابلیت باز شدن */}
                            {test.roles && test.roles.length > 0 && (
                              <NameAgeGenderToggle
                                profile={test.roles[0].profile}
                              />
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

                        <Link
                          href={`/tests/${test.slug}`}
                          className="btn btn-light btn-sm"
                        >
                          معرفی آزمون
                        </Link>

                        <button
                          className="btn btn-sm mt-2"
                          onClick={() => toggleFlip(test.id)}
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
            })}
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-center align-items-center mt-4 gap-2 flex-wrap">
        {/* دکمه قبلی */}
        <button
          className="btn btn-outline-light btn-sm d-flex align-items-center gap-1"
          disabled={page <= 1 || loading}
          onClick={() => handlePageChange(page - 1)}
          style={{ minWidth: "75px" }}
        >
          <i className="bi bi-chevron-right"></i> قبلی
        </button>

        {/* صفحات دایره‌ای */}
        <div className="d-flex align-items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            if (
              p === 1 ||
              p === totalPages ||
              Math.abs(p - page) <= pageRadius
            ) {
              return (
                <button
                  key={p}
                  className={`btn btn-sm rounded-circle ${
                    p === page
                      ? "btn-light text-dark"
                      : "btn-outline-light text-white"
                  }`}
                  style={{ width: "38px", height: "38px", padding: 0 }}
                  onClick={() => handlePageChange(p)}
                >
                  {p}
                </button>
              );
            } else if (
              (p === page - (pageRadius + 1) && page > pageRadius + 2) ||
              (p === page + (pageRadius + 1) &&
                page < totalPages - (pageRadius + 1))
            ) {
              return (
                <span key={p} className="mx-1 text-light">
                  ...
                </span>
              );
            } else {
              return null;
            }
          })}
        </div>

        {/* صفحه فعلی */}
        <span className="mx-2 fw-bold d-none d-md-block text-light">
          صفحه {page} از {totalPages}
        </span>

        {/* دکمه بعدی */}
        <button
          className="btn btn-outline-light btn-sm d-flex align-items-center gap-1"
          disabled={page >= totalPages || loading}
          onClick={() => handlePageChange(page + 1)}
          style={{ minWidth: "75px" }}
        >
          بعدی <i className="bi bi-chevron-left"></i>
        </button>
      </div>

      {/* استایل ریسپانسیو داخلی */}
      <style jsx>{`
        .sms-badge {
          background-color: #e0f7fa; /* رنگ زمینه روشن */
          color: #006064; /* رنگ متن */
          margin-top: 6px;
          font-weight: 500;
          padding: 0.25rem 0.5rem;
          border-radius: 0.5rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        @media (max-width: 767.98px) {
          .container.d-flex {
            flex-direction: column !important;
          }

          .container.d-flex > div:first-child {
            width: 100% !important;
            margin-left: 0 !important;
            position: relative !important;
            top: auto !important;
            margin-bottom: 1rem;
          }

          .row.row-cols-1.row-cols-md-2,
          .row.row-cols-1.row-cols-md-3 {
            --bs-columns: 1 !important;
          }
        }
      `}</style>
    </DashboardLayout>
  );
};

export default MyRoadmaps;
