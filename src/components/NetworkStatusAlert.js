"use client";

import { useEffect, useRef } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import { useRouter } from "next/navigation";

const GlobalNetworkToast = () => {
  const isAlertVisible = useRef(false);
  const toastQueue = useRef([]);
  const router = useRouter();

  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("loginToken");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`; // 👈 حتماً اینو اضافه کن
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    return () => axios.interceptors.request.eject(requestInterceptor);
  }, []);

  // تابع ارسال به واتساپ پشتیبانی
  const sendToWhatsapp = (statusCode, message) => {
    const supportNumber = "989123456789";
    const text = encodeURIComponent(
      `گزارش خطا: ${message} (کد: ${statusCode})`,
    );
    window.open(`https://wa.me/${supportNumber}?text=${text}`, "_blank");
  };

  const showToast = (
    type,
    userMessage,
    errorDetails = null,
    statusCode = null,
    redirectAfter = null,
  ) => {
    const icons = {
      success: "success",
      error: "error",
      warning: "warning",
      info: "info",
    };
    const colors = {
      success: "#16a34a",
      error: "#dc2626",
      warning: "#f59e0b",
      info: "#2563eb",
    };

    if (errorDetails) console.error("Error Details:", errorDetails);

    if (isAlertVisible.current) {
      // فقط اگر پیام مشابه قبلی نیست push کن
      const lastToast = toastQueue.current[toastQueue.current.length - 1];
      if (!lastToast || lastToast.title !== userMessage) {
        toastQueue.current.push({
          type,
          title: userMessage,
          statusCode,
          redirectAfter,
          errorDetails,
        });
      }
      return;
    }

    isAlertVisible.current = true;

    // 🔹 شرط واتساپ
    // 🔹 شرط واتساپ
    const shouldShowWhatsapp =
      (statusCode === 400 && !errorDetails?.response?.data?.message) ||
      statusCode === 403 ||
      statusCode >= 500;

    const htmlContent = `
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <span>${userMessage}</span>
${
  statusCode
    ? `<span style="font-size:0.8rem; font-weight:bold; margin-left:8px; color:#f87171;">${statusCode}</span>`
    : ""
}

    </div>
    ${
      shouldShowWhatsapp
        ? `<button id="sendSupportBtn" style="margin-top:5px; font-size:0.7rem; color:#fff; background:#25D366; border:none; border-radius:4px; padding:2px 5px; cursor:pointer;">ارسال به واتساپ پشتیبانی</button>`
        : ""
    }
  `;

    Swal.fire({
      toast: true,
      position: "bottom-end",
      showConfirmButton: false,
      timer: 4000,
      timerProgressBar: true,
      icon: icons[type] || "info",
      html: htmlContent,
      background: "rgba(0,0,0,0.85)",
      color: colors[type] || "#fff",
      didOpen: (toast) => {
        toast.addEventListener("mouseenter", Swal.stopTimer);
        toast.addEventListener("mouseleave", Swal.resumeTimer);

        const btn = toast.querySelector("#sendSupportBtn");
        if (btn) {
          btn.addEventListener("click", () =>
            sendToWhatsapp(statusCode, userMessage),
          );
        }
      },
    }).then(() => {
      isAlertVisible.current = false;

      if (redirectAfter) {
        setTimeout(() => router.push(redirectAfter), 2000);
      }

      if (toastQueue.current.length > 0) {
        const nextToast = toastQueue.current.shift();
        showToast(
          nextToast.type,
          nextToast.title,
          nextToast.errorDetails,
          nextToast.statusCode,
          nextToast.redirectAfter,
        );
      }
    });
  };

  // بررسی وضعیت اینترنت
  useEffect(() => {
    const handleOffline = () => showToast("error", "اتصال اینترنت قطع شد!");
    const handleOnline = () => showToast("success", "اتصال اینترنت برقرار شد.");

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    if (!navigator.onLine) handleOffline();

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  // هندل تمام خطاهای axios
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (!navigator.onLine) {
          showToast("error", "اتصال اینترنت قطع است.", error);
          return Promise.reject(error);
        }

        const status = error.response?.status;
        const serverMessage = error.response?.data?.message;
        let msg = "خطای ناشناخته رخ داد!";
        let type = "warning";
        let redirectAfter = null;

        switch (status) {
          case 400:
            msg = `${serverMessage ? `: ${serverMessage}` : ""}`;
            type = "error";
            break;
          case 401:
            // پاک کردن توکن و هر داده حساس مرتبط
            localStorage.removeItem("loginToken");
            localStorage.removeItem("userData"); // اگر داده دیگه‌ای ذخیره شده بود
            msg = "دسترسی غیرمجاز، لطفاً وارد شوید.";
            type = "warning";
            showToast(type, msg, error, status, "/"); // آدرس صفحه ورود
            break;

          case 403:
            msg =
              "شما اجازه دسترسی به این بخش را ندارید. با پشتیبانی تماس بگیرید";
            type = "warning";
            break;
          case 404:
            msg = "موردی یافت نشد!";
            type = "info";
            break;
          case 429:
            msg = "درخواست زیاد! لطفاً کمی بعد دوباره امتحان کنید.";
            type = "warning";
            break;
          default:
            if (status >= 500) {
              msg = `خطای سرور رخ داده است${serverMessage ? `: ${serverMessage}` : ""}`;
              type = "error";
            } else msg = error.message || msg;
        }

        showToast(type, msg, error, status, redirectAfter);
        return Promise.reject(error);
      },
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, [router]);

  // هندل خطاهای کلاینت
  useEffect(() => {
    const handleJsError = (message, source, lineno, colno, error) => {
      showToast("error", `خطای جاوااسکریپت: ${message}`, {
        message,
        source,
        lineno,
        colno,
        error,
      });
    };

    const handlePromiseRejection = (event) => {
      showToast(
        "error",
        `${event.reason?.message || event.reason}`,
        event.reason,
      );
    };

    window.addEventListener("error", handleJsError);
    window.addEventListener("unhandledrejection", handlePromiseRejection);

    return () => {
      window.removeEventListener("error", handleJsError);
      window.removeEventListener("unhandledrejection", handlePromiseRejection);
    };
  }, []);

  return null;
};

export default GlobalNetworkToast;
