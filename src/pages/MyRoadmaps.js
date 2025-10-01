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
import { TbArrowBackUpDouble } from "react-icons/tb";
import NameAgeGenderToggle from "@/pages/NameAgeGenderToggle";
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
        e.currentTarget.src = fallback || "/images/logo (2).png";
      }}
    />
  );
};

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

const staticSlugs = {
  "نقشه شناخت مسیر طلایی (شخصیت‌شناسی شغلی)": "job-personality",
  "نقشه شناخت گام‌های مشترک (معلم و دانش آموز - بالای ۱۳ سال)":
    "teacher_student_t",
  "نقشه شناخت گام‌های مشترک (معلم و دانش آموز - ۷ تا ۱۲ سال)":
    "teacher-student-under13",
  "نقشه شناخت نخبگان فردا (گزینش فردا - متوسطه دوم)":
    "school_entrance_exam_9_to_10",
  "نقشه شناخت نخبگان فردا (گزینش مدارس - متوسطه اول)": "school-entrance-middle",
  "نقشه شناخت نخبگان فردا (گزینش مدارس - دبستان)": "school-entrance-primary",
  "نقشه شناخت نخبگان فردا (گزینش مدارس) - پیش دبستانی":
    "school_entrance_exam_0",
  "نقشه شناخت راز فرزندان (تعامل والدین و فرزند) - بالای ۱۶ سال":
    "parent-child-16plus",
  "نقشه شناخت مسیرشناس (استعدادیابی)": "talent",
};

const paginateSize = Number(process.env.NEXT_PUBLIC_PAGINATION_PAGE_SIZE) || 30;
const MyRoadmaps = () => {
  const router = useRouter();
  const [noTestsAlertShown, setNoTestsAlertShown] = useState(false);
  const [boughtTests, setBoughtTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flippedCards, setFlippedCards] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const { showLoader, hideLoader } = useLoading() || {};
  const [searchValue, setSearchValue] = useState("");
  const [roadmapOptions, setRoadmapOptions] = useState([]);
  const [page, setPage] = useState(1);
  const pageSize = paginateSize;
  const [totalPages, setTotalPages] = useState(1);
  const pageRadius = 2;
  const [totalRecords, setTotalRecords] = useState(0);

  const [filters, setFilters] = useState({
    q: "",
    filter__profile__is_male: "",
    filter__is_finished: "",
    filter__roadmap__id: "",
  });

  const handleSearchInputChange = (e) => {
    setSearchValue(e.target.value);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleSearch = () => {
    setFilters((prev) => ({
      ...prev,
      q: searchValue,
    }));
    setPage(1);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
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
      customClass: {
        popup: "custom-swal-z-index",
      },
    });
  };

  const fetchBoughtTests = async (background = false) => {
    if (!background) {
      setLoading(true);
      showLoader();
      setBoughtTests([]);
    }

    try {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        if (!background) {
          setLoading(false);
          hideLoader();
          await Swal.fire({
            icon: "info",
            title: "وارد نشده‌اید",
            text: "برای مشاهده آزمون‌های خریداری‌شده، ابتدا وارد شوید.",
            confirmButtonText: "ورود",
          });
          router.push("/");
        }
        return;
      }

      const query = new URLSearchParams({
        ...filters,
        page: page,
      });

      const response = await axios.get(
        `${API_BASE}/roadmap/?${query.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const { results } = response.data;
      const roadmaps = results.roadmaps || [];

      const allRoadmapsForFilter = results.roadmaps_filter || [];
      setRoadmapOptions(allRoadmapsForFilter);

      const totalRecords = roadmaps.length || 0;
      setTotalRecords(totalRecords);
      setTotalPages(Math.ceil(response.data.count / pageSize));

      if (roadmaps.length === 0 && !background) {
        const isFilterActive =
          filters.q ||
          filters.filter__profile__is_male ||
          filters.filter__is_finished ||
          filters.filter__roadmap__id;

        if (isFilterActive) {
          Swal.fire({
            icon: "info",
            title: "نتیجه‌ای یافت نشد",
            text: "نقشه شناختی مطابق فیلتر یا جستجوی شما پیدا نشد.",
            confirmButtonText: "تأیید",
            width: "390px",
          });
        } else {
          Swal.fire({
            icon: "warning",
            title: "هیچ نقشه شناختی خریداری نشده",
            text: "برای مشاهده نقشه‌ها خرید نقشه شناخت را کلیک کنید",
            confirmButtonText: "خرید نقشه شناخت",
            showCancelButton: true,
            cancelButtonText: "برگشت",
            reverseButtons: true,
            width: "390px",
          }).then(({ isConfirmed }) => {
            if (isConfirmed) router.push("/shop");
          });
        }
      }

      const mappedTests = await Promise.all(
        roadmaps.map(async (roadmapItem) => {
          const roleProfile = roadmapItem.roles?.[0]?.profile;

          const statusTextMap = {
            0: "نیاز به اشتراک ویژه",
            1: "تمام شده",
            2: "آماده انجام",
            3: "در حال انجام",
            4: "در حال پردازش",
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

          let smsStatus = "پیامک ارسال نشده";
          if (roadmapItem.sms?.mobile) {
            const smsReceiverName =
              roadmapItem.sms?.receiver_name || "کارجوی عزیز";
            const smsTimeRaw = roadmapItem.sms?.create || null;
            const smsTime = formatFaDateTime(smsTimeRaw);
            smsStatus = `پیامک برای ${smsReceiverName} به شماره ${roadmapItem.sms.mobile}${
              smsTime !== "-" ? ` در تاریخ ${smsTime}` : ""
            } ارسال شد`;
          }

          let deliveryStatus = "⏳در صف ارسال "; // حالت پیش‌فرض

          if (roadmapItem.sms) {
            if (roadmapItem.sms.is_delivered === true)
              deliveryStatus = "✅پیامک ارسال شده";
            else if (roadmapItem.sms.is_delivered === false)
              deliveryStatus = "ناموفق ❌";
            else deliveryStatus = "در صف ارسال ⏳"; // دقیقا اینجا حالت null
          }

          return {
            id: roadmapItem.id,
            token: roadmapItem.token,
            slug: roadmapItem.roadmap?.id?.toLowerCase() || roadmapItem.id,
            title:
              roadmapItem.roadmap?.title ||
              roadmapItem.title ||
              `نقشه شناخت ${roadmapItem.id}`,
            rmId: roadmapItem.roadmap.id,
            description: `وضعیت: ${statusText}`,
            price: 0,
            image: `/images/${roadmapItem.roadmap?.id || roadmapItem.id}.png`,
            desc: `مناسب برای سنین ${roleProfile?.age ?? "-"} سال`,
            testUrl: roadmapItem.result_url || null,
            status: statusText,
            smsStatus,
            deliveryStatus, // 👈 این رو به آبجکت اضافه کن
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

      const mappedTestsWithSlug = mappedTests.map((item) => {
        return {
          ...item,
          slug: item.slug || `default-slug`, // اگر داده slug ندارد، fallback
        };
      });

      setBoughtTests(mappedTestsWithSlug);
      setNoTestsAlertShown(false);
    } catch (error) {
      console.error("خطا در دریافت نقشه شناخت‌ها:", error);
      if (!background) {
        setBoughtTests([]);
        await Swal.fire({
          icon: "error",
          title: "خطا در دریافت داده‌ها",
          text: "مشکلی در ارتباط با سرور رخ داده است.",
          confirmButtonText: "تأیید",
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
    fetchBoughtTests();
  }, [page, filters]);

  const toggleFlip = (id) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNavigate = (slug) => {
    showLoader("در حال بارگذاری...");
    const url = `https://braintest.ir/tests/${slug}`;
    window.location.href = url;
    hideLoader();
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };

  const handleBulkPaste = () => {
    router.push("/sendSmsRoadmap");
  };

  const getStatusButton = (test) => {
    const handleShare = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        const res = await axios.get(
          `${API_BASE}/roadmap/share/${test.token}/`,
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
                  <button className="share-btn" data-app="${app}" style="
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
                      <i className="${icon}" style="font-size: 30px;"></i>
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

    const handleSendShare = () => {
      let shareLink = "";

      if (test.authRequired) {
        shareLink = `${window.location.origin}/record/0?token=${test.token}`;
      } else {
        shareLink = `${window.location.origin}/roadmap?token=${test.token}`;
      }

      if (navigator.share) {
        navigator
          .share({
            title: "دعوت به آزمون",
            text: "این آزمون رو از دست نده 👇",
            url: shareLink,
          })
          .then(() => console.log("اشتراک‌گذاری موفق"))
          .catch((error) => console.log("خطا در اشتراک‌گذاری:", error));
      } else {
        navigator.clipboard.writeText(shareLink);
        alert("لینک کپی شد ✅");
      }
    };

    if (test.status === "تمام شده") {
      return (
        <div
          className="d-flex align-items-center justify-content-end"
          style={{ gap: "0.5rem", flexWrap: "nowrap", overflowX: "auto" }}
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
            style={{ whiteSpace: "nowrap", flexShrink: 0 }}
          >
            <FiShare2 /> اشتراک‌گذاری
          </button>
        </div>
      );
    } else if (test.status === "آماده انجام") {
      return (
        <div
          className="d-flex flex-column align-items-end w-100"
          style={{ gap: "0.5rem" }}
        >
          {/* ردیف بالا: اشتراک‌گذاری و شروع آزمون */}
          <div
            className="d-flex justify-content-end w-100"
            style={{ gap: "0.5rem" }}
          >
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleSendShare}
            >
              اشتراک‌گذاری
            </button>

            <button
              className="btn btn-dark btn-sm text-light"
              style={{ whiteSpace: "nowrap", flexShrink: 0 }}
              onClick={() => {
                if (test.authRequired) {
                  router.push(`/record/0?token=${test.token}`);
                } else {
                  router.push(`/roadmap?token=${test.token}`);
                }
              }}
            >
              شروع آزمون
            </button>
          </div>

          <button
            className="btn btn-danger btn-sm text-white w-100"
            style={{ whiteSpace: "nowrap" }}
            onClick={async () => {
              try {
                const { isConfirmed } = await Swal.fire({
                  title: "بازگشت به کیف پول",
                  text: "با بازگشت به کیف پول، به دلیل هزینه‌های زیرساختی، مبلغ بین 2 تا 5 هزار تومان کسر شده و باقی‌مانده هزینه به کیف پول شما مسترد خواهد شد.",
                  icon: "warning",
                  showCancelButton: true,
                  confirmButtonText: "تأیید",
                  cancelButtonText: "انصراف",
                });

                if (!isConfirmed) return;

                const token = localStorage.getItem("loginToken");
                if (!token) throw new Error("توکن ورود یافت نشد");

                await axios.post(
                  `${API_BASE}/roadmap/rollback/${test.token}/`,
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

                setBoughtTests((prev) =>
                  prev.filter((t) => t.token !== test.token),
                );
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
            استرداد وجه
          </button>
        </div>
      );
    } else if (test.status === "در حال انجام") {
      return (
        <button
          className="btn btn-light btn-sm"
          onClick={() => {
            if (test.authRequired) {
              router.push(`/record/0?token=${test.token}`);
            } else {
              router.push(`/roadmap?token=${test.token}`);
            }
          }}
        >
          آزمون در حال انجام
        </button>
      );
    } else if (test.status === "نیاز به اشتراک ویژه") {
      return (
        <button
          className="btn btn-danger btn-sm"
          onClick={() => router.push("/vip")}
          style={{ minWidth: "110px" }}
        >
          خرید اشتراک ویژه
        </button>
      );
    } else if (test.status === "در حال پردازش") {
      return (
        <button
          className="btn btn-info btn-sm d-flex align-items-center justify-content-center gap-2"
          disabled
          style={{ minWidth: "130px" }}
        >
          <div
            className="spinner-border spinner-border-sm text-light"
            role="status"
          >
            <span className="visually-hidden">Loading...</span>
          </div>
          در حال پردازش
        </button>
      );
    }
  };

  if (loading)
    return (
      <p className="text-center mt-5">در حال بارگذاری نقشه شناخت‌ها ...</p>
    );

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
              onClick={() => {
                setFilters({
                  q: "",
                  filter__profile__is_male: "",
                  filter__status: "",
                  filter__roadmap__id: "",
                });
                setPage(1);
              }}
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
              name="is_finished"
              value={filters.is_finished}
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
              style={{ borderRadius: "0.7rem" }}
            >
              <option value="">نوع نقشه‌ها</option>
              {roadmapOptions.map((rm) => (
                <option key={rm.id} value={rm.id}>
                  {rm.title}
                </option>
              ))}
            </select>

            <button
              className="btn btn-primary px-4 w-100"
              onClick={() => fetchBoughtTests()}
              style={{ borderRadius: "0.75rem", padding: "0.5rem 3.5rem" }}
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
            <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-3 filters-actions">
              <button
                className="btn btn-outline-dark btn-dark text-white d-flex align-items-center gap-1"
                onClick={() => setShowFilters(!showFilters)}
                style={{ borderRadius: "0.75rem", padding: "0.5rem 1.5rem" }}
                aria-label={showFilters ? "بستن فیلترها" : "نمایش فیلترها"}
              >
                {showFilters ? <FiX /> : <FiFilter />}
                فیلترها
              </button>

              <button
                className="btn btn-outline-dark btn-dark text-white d-flex align-items-center gap-1"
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
                    fill="#f4f2f2ff"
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

          <div className="row g-3">
            {boughtTests.map((test, index) => {
              const key = test.token || `${test.id}-${index}`;
              const isFlipped = flippedCards[test.id] || false;
              const roles = test.roles || [];

              return (
                <div
                  key={key}
                  className={`col-12 col-md-6 ${showFilters ? "col-lg-6" : "col-lg-4"}`}
                >
                  <div className="flip-card-container">
                    <div className={`flip-card ${isFlipped ? "flipped" : ""}`}>
                      <div
                        className="card h-100 rounded-3 d-flex flex-column flex-md-row flip-card-front"
                        style={{
                          minHeight: "290px",
                          background: "rgba(255, 255, 255, 0.25)",
                          backdropFilter: "blur(12px)",
                          WebkitBackdropFilter: "blur(12px)",
                          border: "1px solid rgba(255, 255, 255, 0.2)",
                        }}
                      >
                        <img
                          src={
                            `/images/products/roadmap/${test.rmId}.png` ||
                            "/images/logo (2).png"
                          }
                          alt={test.title}
                          className="img-fluid rounded-circle my-4 mt-md-0 me-md-4 align-self-center"
                          style={{
                            width: "100px",
                            height: "100px",
                            objectFit: "cover",
                          }}
                          loading="lazy"
                        />

                        <div className="card-body d-flex flex-column justify-content-between">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h5 className="card-title card-clr fs-6 mb-1">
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
                              <strong className="card-clr">
                                وضعیت آزمون:{" "}
                              </strong>
                              <span
                                className={`badge rounded-pill ${
                                  test.status === "تمام شده"
                                    ? "bg-success text-white"
                                    : test.status === "در حال انجام"
                                      ? "bg-warning text-dark"
                                      : "bg-secondary text-white"
                                }`}
                              >
                                {test.status}
                              </span>
                            </p>

                            {test.doneDate && (
                              <p
                                className="mb-1 small"
                                style={{ color: "white" }}
                              >
                                <strong className="card-clr">
                                  تاریخ انجام:{" "}
                                </strong>
                                {test.doneDate || "***"}
                              </p>
                            )}

                            {/* تغییرات جدید: نمایش نام آزمون‌دهنده و دکمه مودال */}
                            {roles && (
                              <div className="d-flex align-items-center justify-content-between">
                                <p className="mb-0 small">
                                  {/* <strong className="">
                                    آزمون دهندگان:
                                  </strong>
                                  <br /> */}

                                  {roles.map((role, index) => {
                                    const profile = role.profile;
                                    const roleTitle = role.title;

                                    return (
                                      <React.Fragment
                                        key={`${roleTitle}-${profile.name}-${index}`}
                                      >
                                        <span
                                          className="me-1 fw-bold card-clr"
                                          style={{
                                            color: "#2c3e50",
                                            cursor: "pointer",
                                          }}
                                          onClick={() =>
                                            showProfileDetailsModal(profile)
                                          }
                                        >
                                          {`${roleTitle}: ${profile.name ?? "نامشخص"}`}
                                        </span>
                                        <br />
                                      </React.Fragment>
                                    );
                                  })}
                                </p>
                              </div>
                            )}

                            {/* {test.roles && test.roles.length > 0 && (
                              <p className="mb-0 small ">
                                  <strong>آزمون دهنده:</strong>
                                  <span className="ms-1 fw-bold">
                                    {profile.name ?? "نامشخص"}
                                  </span>
                                </p>
                              
                            )} */}

                            {test.expireDate && (
                              <p className="mb-1 small">
                                <strong className="">تاریخ انقضا: </strong>
                                {test.expireDate || "-"}
                              </p>
                            )}
                          </div>
                          <p className="mb-2 small">
                            {/* <strong className="">
                                وضعیت پیامک:{" "}
                              </strong> */}
                            <span className="badge sms-badge d-block">
                              {test.smsStatus || "نامشخص"}
                            </span>
                          </p>

                          {/* باکس وضعیت پیامک و دلیوری */}
                          <div className="sms-box mt-2">
                            <div
                              className={`delivery${
                                test.deliveryStatus?.includes("تحویل داده شد")
                                  ? "delivered"
                                  : test.deliveryStatus?.includes("ناموفق")
                                    ? "failed"
                                    : "pending"
                              }`}
                            >
                              {/* <span className="sms-label">🚚 دلیوری:</span> */}
                              <span className="sms-text">
                                {test.deliveryStatus}
                              </span>
                            </div>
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
                  disabled={loading}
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

        .flip-card-front .card-body .text-white,
        .flip-card-front .card-body .text-white strong,
        .flip-card-front .card-body .text-white span,
        .flip-card-front .card-body .btn-link {
          color: white !important;
        }

        .flip-card-front .card-body .dark-text {
          color: #2c3e50 !important; /* فقط برای عنوان اصلی */
        }

        .sms-box {
          background: rgba(255, 255, 255, 0.6);
          border-radius: 12px;
          // width: fit-content;
          padding: 10px 14px;
          margin-top: 8px;
          font-size: 0.85rem;
          box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.08);
          text-align: center;
          direction: rtl;
        }

        .sms-row {
          display: flex;
          align-items: center;

          justify-content: space-between;
          margin-bottom: 6px;
        }

        .sms-label {
          font-weight: bold;
          color: #34495e;
          margin-left: 8px;
        }

        .sms-text {
          font-size: 0.65rem;
          font-weight: bold;
          // font-weight: 400;
        }

        /* رنگ‌بندی Delivery */
        .delivery.delivered {
          // background: #eafaf1;
          border-radius: 8px;
          padding: 4px 8px;
          color: #1e7d32;
          // font-weight: bold;
        }

        .delivery.failed {
          // background: #fdecea;
          border-radius: 8px;
          padding: 4px 8px;
          color: #c62828;
          font-weight: bold;
        }

        .delivery.pending {
          background: #fff8e1;
          border-radius: 8px;
          padding: 4px 8px;
          color: #f57c00;
          font-weight: bold;
        }

        /* برای کامپوننت NameAgeGenderToggle که پس‌زمینه سفید دارد */
        .card-text.text-dark {
          color: #212529 !important;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default MyRoadmaps;
