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
import DashboardLayout from "@/components/layouts/DashboardLayout";
import "bootstrap/dist/css/bootstrap.min.css";
import { IoIosArrowRoundForward } from "react-icons/io";
import { TbArrowBackUpDouble } from "react-icons/tb";
import NameAgeGenderToggle from "@/pages/NameAgeGenderToggle"; // Import NameAgeGenderToggle component
import { useRef } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const LazyImage = ({ src, alt, className, style, fallback }) => {
  const [isVisible, setIsVisible] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    if (imgRef.current) observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, []);

  if (!isVisible) {
    return (
      <div
        ref={imgRef}
        style={{
          width: style?.width || 100,
          height: style?.height || 100,
          borderRadius: "50%",
          background: "#eee",
        }}
      />
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className={className}
      style={style}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = fallback || "/images/default.png";
      }}
    />
  );
};

const staticSlugs = {
  IVA2: "iva2",
  YEMSQ: "yemsq",
  NEO: "neo",
  GARDNER: "gardner",
  MMPI: "mmpi",
  SII: "sii",
  MCMI: "mcmi",
  HOLLAND: "holland",
  MBTI: "mbti",
  BNQ: "bnq",
  CAQ: "caq",
  RCPM: "rcpm",
  APM: "apm",
  EPT: "ept",
  BARON: "baron",
  CDI: "cdi",
  BDI: "bdi",
  MOCI: "moci",
};

// فرمت‌کننده تاریخ با بازگشت "-" در نبود تاریخ
const formatFaDateTime = (value) => {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleString("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Tehran",
    });
  } catch {
    return "-";
  }
};

const MyCourses = () => {
  const router = useRouter();
  const [records, setRecords] = useState([]);

  const [noTestsAlertShown, setNoTestsAlertShown] = useState(false);
  const [boughtTests, setBoughtTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flippedCards, setFlippedCards] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const { showLoader, hideLoader } = useLoading() || {};
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [testOptions, setTestOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const pageRadius = 2;
  const [totalRecords, setTotalRecords] = useState(0);
  const [nextPageUrl, setNextPageUrl] = useState(null);
  const [prevPageUrl, setPrevPageUrl] = useState(null);

  const [filters, setFilters] = useState({
    q: "",
    filter__profile__is_male: "",
    filter__is_finished: "",
    filter__test__id: "",
  });

  const handleBulkPaste = () => {
    router.push("/sendSmsRecord");
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      fetchBoughtTests();
    }
  };

  // تابع جدید برای نمایش مودال اطلاعات آزمون‌دهنده
  const showProfileDetailsModal = (profile) => {
    if (!profile) return;
    const gender = profile.is_male === true ? "مرد" : "زن";

    Swal.fire({
      title: "اطلاعات آزمون‌دهنده",
      html: `
        <div dir="rtl" style="text-align: right; font-size: 16px;">
          <p><strong>نام:</strong> ${profile.name ?? "نامشخص"}</p>
          <p><strong>شماره موبایل:</strong> ${profile.mobile ?? "نامشخص"}</p>
          <p><strong>سن:</strong> ${profile.age ?? "-"}</p>
          <p><strong>جنسیت:</strong> ${gender}</p>
        </div>
      `,
      confirmButtonText: "بستن",
      confirmButtonColor: "#3085d6",
      showClass: {
        popup: "animate__animated animate__fadeInDown",
      },
      hideClass: {
        popup: "animate__animated animate__fadeOutUp",
      },
    });
  };

  const fetchBoughtTests = async (background = false) => {
    if (!background) {
      showLoader();
      setLoading(true);
      setBoughtTests([]);
    }

    try {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        if (!background) {
          setLoading(false);
          hideLoader();
          Swal.fire({
            icon: "info",
            title: "وارد نشده‌اید",
            text: "ابتدا وارد شوید.",
          });
          router.push("/");
        }
        return;
      }

      const query = new URLSearchParams({
        ...filters,
        page: page,
        page_size: pageSize,
      });

      const response = await axios.get(
        `${API_BASE}/record/?${query.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const allTestsForFilter = response.data?.results?.records_filter || [];
      setTestOptions(allTestsForFilter);

      const records = response.data?.results?.records || [];
      setRecords(records);

      const effectivePageSize = records.length || pageSize;
      setTotalPages(Math.ceil((response.data.count || 0) / effectivePageSize));

      const mappedTests = records.map((record) => {
        const statusTextMap = {
          0: "عدم اشتراک",
          1: "تمام شده",
          2: "آماده انجام",
        };
        const statusText = statusTextMap[record.status] || "نامشخص";

        const smsReceiverName = record.sms?.receiver_name || "کارجوی عزیز";

        const smsTimeRaw = record.sms?.create || null;
        const smsTime = formatFaDateTime(smsTimeRaw);

        let smsStatus = "پیامک ارسال نشده";
        if (record.sms?.mobile) {
          smsStatus = `پیامک برای ${smsReceiverName} به شماره ${record.sms.mobile}${
            smsTime !== "-" ? ` در تاریخ ${smsTime}` : ""
          } ارسال شد`;
        }

        return {
          id: record.test?.id || record.id || record.token,
          token: record.token,
          slug: record.test?.id?.toLowerCase() || "",
          title: record.test?.id ? ` ${record.test.id}` : "آزمون نامشخص",
          description: `وضعیت: ${statusText}`,
          price: 0,
          desc: record.test?.min_age
            ? `مناسب برای سنین ${record.test.min_age} به بالا`
            : "",
          testUrl: record.result_url || null,
          status: statusText,
          smsStatus,
          doneDate: formatFaDateTime(record.submit_on),
          expireDate: null,
          profile: record.profile, // اضافه کردن اطلاعات پروفایل
        };
      });

      setBoughtTests(mappedTests);
    } catch (error) {
      console.error("خطا در دریافت آزمون‌ها:", error);
      if (!background) {
        setBoughtTests([]);
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: "مشکل در ارتباط با سرور",
        });
      }
    } finally {
      if (!background) {
        setLoading(false);
        hideLoader();
      }
    }
  };

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        if (!token) return console.warn("توکنی پیدا نشد.");

        const { data } = await axios.get(`${API_BASE}/record/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const allTestsForFilter = data.results?.records_filter || [];
        setTestOptions(allTestsForFilter);
      } catch (error) {}
    };

    fetchTests();
  }, []);

  useEffect(() => {
    if (!loading && boughtTests.length === 0 && !noTestsAlertShown) {
      setNoTestsAlertShown(true);

      const isFilterActive =
        filters.q ||
        filters.filter__profile__is_male ||
        filters.filter__is_finished ||
        filters.filter__test__id;

      if (isFilterActive) {
        Swal.fire({
          icon: "info",
          title: "هیچ محصولی یافت نشد",
          text: "محصولی با مشخصات انتخاب شده پیدا نشد.",
          confirmButtonText: "باشه",
        });
      } else {
        Swal.fire({
          title: "آزمونی یافت نشد",
          text: "شما در حال حاضر آزمونی ندارید. برای خرید آزمون به صفحه محصولات مراجعه کنید.",
          icon: "info",
          showCancelButton: true,
          confirmButtonText: "بازگشت",
          cancelButtonText: "خرید محصولات",
          reverseButtons: true,
        }).then((result) => {
          if (result.isConfirmed) {
            router.back();
          } else if (result.dismiss === Swal.DismissReason.cancel) {
            router.push("/shop");
          }
        });
      }
    }
  }, [loading, boughtTests, router, noTestsAlertShown, filters]);

  useEffect(() => {
    fetchBoughtTests();
  }, [router]);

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

  const getStatusButton = (test) => {
    const quizId = test.id || test.token;

    const handleShare = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        const res = await axios.get(`${API_BASE}/record/share/${test.token}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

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
          customClass: {
            popup: "share-modal-popup",
          },
          didOpen: () => {
            const copyBtn = document.getElementById("copyBtn");
            const copyInput = document.getElementById("copyInput");

            const closeBtn = document.getElementById("closeModalBtn");
            closeBtn?.addEventListener("click", () => {
              Swal.close();
            });

            copyBtn?.addEventListener("click", () => {
              navigator.clipboard.writeText(copyInput.value).then(() => {
                Swal.fire({
                  icon: "success",
                  title: "کپی شد!",
                  text: "لینک در کلیپ‌بورد ذخیره شد.",
                  timer: 1500,
                  showConfirmButton: false,
                });
              });
            });

            document.querySelectorAll(".share-btn").forEach((btn) => {
              const app = btn.getAttribute("data-app");
              const encoded = encodeURIComponent(shareLink);

              btn.addEventListener("click", () => {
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
                    return;
                }

                if (url) window.open(url, "_blank");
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
        <div
          className="d-flex align-items-center justify-content-end"
          style={{
            gap: "0.5rem",
            flexWrap: "nowrap",
            overflowX: "auto",
          }}
        >
          {test.testUrl && (
            <a
              href={test.testUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-success btn-sm text-light"
              style={{
                whiteSpace: "nowrap",
                minWidth: "110px",
                flexShrink: 0,
              }}
            >
              مشاهده گزارش
            </a>
          )}

          <button
            className="btn btn-secondary text-white btn-sm d-flex align-items-center gap-1"
            onClick={handleShare}
            style={{
              whiteSpace: "nowrap",
              minWidth: "110px",
              flexShrink: 0,
            }}
          >
            <FiShare2 />
            اشتراک‌گذاری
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
            href={`/quiz/0?token=${test.token}`}
            className="btn btn-dark btn-sm text-light"
            style={{
              whiteSpace: "nowrap",
              minWidth: "110px",
              flexShrink: 0,
            }}
          >
            شروع آزمون
          </Link>

          <button
            className="btn btn-secondary text-white btn-sm d-flex align-items-center gap-1"
            onClick={async () => {
              try {
                const { isConfirmed } = await Swal.fire({
                  title: "بازگشت به کیف پول",
                  text: "با بازگشت به کیف پول، مبلغ کسری 2 تا 5 هزار تومان اعمال می‌شود و باقی‌مانده مسترد خواهد شد.",
                  icon: "warning",
                  showCancelButton: true,
                  confirmButtonText: "تأیید",
                  cancelButtonText: "انصراف",
                });

                if (!isConfirmed) return;

                const token = localStorage.getItem("loginToken");
                if (!token) throw new Error("توکن ورود یافت نشد");

                const response = await axios.post(
                  `${API_BASE}/record/rollback/${test.token}/`,
                  {},
                  { headers: { Authorization: `Bearer ${token}` } },
                );

                setBoughtTests((prev) =>
                  prev.filter((t) => t.token !== test.token),
                );

                Swal.fire({
                  icon: "success",
                  title: "عملیات موفق",
                  html: `
          <p>مبلغ آزمون به کیف پول شما مسترد گردید.</p>
        `,
                  confirmButtonText: "تأیید",
                });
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
            style={{
              whiteSpace: "nowrap",
              minWidth: "110px",
              flexShrink: 0,
            }}
          >
            بازگشت به کیف پول
          </button>
        </div>
      );
    } else {
      return (
        <div>
          <button
            className="btn btn-danger btn-sm"
            disabled
            style={{ width: "100px" }}
          >
            پایان اشتراک
          </button>
        </div>
      );
    }
  };

  const handleNavigate = (slug) => {
    showLoader("در حال بارگذاری...");
    const url = `https://braintest.ir/tests/${slug}`;
    window.location.href = url;
    hideLoader();
  };

  if (loading)
    return <p className="text-center mt-5">در حال بارگذاری آزمون‌ها ...</p>;

  return (
    <div>
      <div
        className="mb-4 px-4 py-3 rounded-4 text-center d-flex justify-content-center mx-auto w-25"
        style={{
          transition: "all 0.3s ease",
          display: "inline-block",
          textAlign: "center",
          width: "50vw",
          boxShadow: "inset -4px 2px 55px 18px rgba(224, 224, 229, 1)",
        }}
      >
        <h4
          className="fw-bold mb-0"
          style={{
            color: "#2c3e50",
          }}
        >
          آزمون‌های من
        </h4>
      </div>
      <div
        className="container py-4 d-flex"
        dir="rtl"
        style={{ maxWidth: "1180px" }}
      >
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
                  filter__test__id: "",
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
              name="filter__test__id"
              value={filters.filter__test__id}
              onChange={handleFilterChange}
              className="form-select mb-3"
              style={{ borderRadius: "0.7rem" }}
            >
              <option value="">نوع آزمون</option>
              {testOptions.map((test) => (
                <option key={test.id} value={test.id}>
                  {test.title || test.id}
                </option>
              ))}
            </select>

            <button
              className="btn btn-primary px-5 w-100"
              onClick={fetchBoughtTests}
              style={{ borderRadius: "0.75rem", padding: "0.9rem 3.5rem" }}
            >
              اعمال فیلتر
            </button>
          </div>
        )}

        <div style={{ flex: 1 }}>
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
            <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-3">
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
                  value={filters.q}
                  onChange={handleFilterChange}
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
                className="btn btn-primary px-5"
                onClick={fetchBoughtTests}
                style={{ borderRadius: "0.75rem", padding: "0.9rem 3.5rem" }}
              >
                جستجو
              </button>
            </div>
          </div>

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
              const profile = test.profile;

              return (
                <div key={key} className="col">
                  <div className="flip-card-container">
                    <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                      <div
                        className="card h-100 rounded-3 d-flex flex-row flip-card-front"
                        style={{
                          minHeight: "320px",
                          background: "rgba(255, 255, 255, 0.25)",
                          backdropFilter: "blur(12px)",
                          WebkitBackdropFilter: "blur(12px)",
                          border: "1px solid rgba(255, 255, 255, 0.2)",
                        }}
                      >
                        <LazyImage
                          src={test.image}
                          alt={test.title}
                          className="img-fluid rounded-circle me-4 align-self-center"
                          style={{
                            width: "100px",
                            height: "100px",
                            objectFit: "cover",
                          }}
                          fallback="/images/default.png"
                        />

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

                          <div className="mb-2">
                            <p className="mb-1 small">
                              <strong className="text-white">
                                وضعیت آزمون:{" "}
                              </strong>
                              <span
                                className={`badge rounded-pill ${
                                  test.status === "تمام شده"
                                    ? "bg-success"
                                    : test.status === "در حال انجام"
                                      ? "bg-warning text-dark"
                                      : "bg-secondary text-light"
                                }`}
                              >
                                {test.status}
                              </span>
                            </p>
                            <p className="mb-2 small">
                              <strong className="text-white">
                                وضعیت پیامک:{" "}
                              </strong>
                              <span className="badge sms-badge">
                                {test.smsStatus || "نامشخص"}
                              </span>
                            </p>

                            {/* نمایش نام آزمون‌دهنده و دکمه مودال */}
                            {profile && (
                              <div className="d-flex align-items-center justify-content-between mb-1">
                                <p className="mb-0 small text-white">
                                  <strong>آزمون دهنده:</strong>
                                  <span
                                    className="me-1"
                                    style={{ fontWeight: "bold" }}
                                  >
                                    {profile.name ?? "نامشخص"}
                                  </span>
                                </p>
                                <button
                                  className="btn btn-link btn-sm text-decoration-none"
                                  onClick={() =>
                                    showProfileDetailsModal(profile)
                                  }
                                  style={{
                                    color: "white",
                                    fontWeight: "bold",
                                    whiteSpace: "nowrap",
                                    padding: 0,
                                  }}
                                >
                                  مشاهده جزئیات
                                </button>
                              </div>
                            )}

                            <p className="mb-1 small text-white">
                              <strong>تاریخ انجام: </strong>
                              {test.doneDate ?? "***"}
                            </p>

                            {test.expireDate && (
                              <p className="mb-1 small text-white">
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

                        <button
                          onClick={() => handleNavigate(test.slug)}
                          className="btn btn-light btn-sm"
                        >
                          معرفی آزمون
                        </button>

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
        <button
          className="btn btn-outline-light btn-sm d-flex align-items-center gap-1"
          disabled={page <= 1 || loading}
          onClick={() => handlePageChange(page - 1)}
          style={{ minWidth: "75px" }}
        >
          <i className="bi bi-chevron-right"></i> قبلی
        </button>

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

        <span className="mx-2 fw-bold d-none d-md-block text-light">
          صفحه {page} از {totalPages}
        </span>

        <button
          className="btn btn-outline-light btn-sm d-flex align-items-center gap-1"
          disabled={page >= totalPages || loading}
          onClick={() => handlePageChange(page + 1)}
          style={{ minWidth: "75px" }}
        >
          بعدی <i className="bi bi-chevron-left"></i>
        </button>
      </div>

      <style jsx>{`
        .sms-badge {
          background-color: #e0f7fa;
          color: #006064;
          font-weight: 500;
          padding: 0.25rem 0.5rem;
          border-radius: 0.5rem;
          margin-top: 6px;
          white-space: normal; /* اجازه می‌دهد متن بشکند */
          line-height: 1.5; /* فاصله بین خطوط */
          word-break: break-word; /* شکست متن طولانی بدون مشکل */
        }

        .custom-swal-z-index {
          z-index: 10000 !important;
        }

        /* استایل‌های زیر برای تضمین دیده شدن متن در پس‌زمینه نیمه‌شفاف اضافه شده‌اند */
        .flip-card-front .card-body p,
        .flip-card-front .card-body strong {
          color: #2c3e50 !important;
        }

        .flip-card-front .card-body .text-white,
        .flip-card-front .card-body .text-white strong,
        .flip-card-front .card-body .text-white span,
        .flip-card-front .card-body .btn-link {
          color: white !important;
        }

        .flip-card-front .card-body .dark-text {
          // color: #2c3e50 !important;
        }

        /* برای کامپوننت NameAgeGenderToggle که پس‌زمینه سفید دارد */
        .card-text.text-dark,
        .card-body .text-dark {
          color: #212529 !important;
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
    </div>
  );
};

export default MyCourses;
