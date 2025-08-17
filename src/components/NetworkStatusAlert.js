// components/NetworkStatusAlert.jsx
'use client';

import { useEffect, useRef } from "react";
import Swal from "sweetalert2";

const NetworkStatusAlert = () => {
  const isAlertVisible = useRef(false);

  useEffect(() => {
    const handleOffline = () => {
      if (!isAlertVisible.current) {
        isAlertVisible.current = true;
        Swal.fire({
          icon: "error",
          title: "قطع اتصال اینترنت",
          text: "اتصال اینترنت شما قطع شده است. لطفاً اتصال خود را بررسی کنید.",
          confirmButtonText: "تأیید",
          allowOutsideClick: false,
          allowEscapeKey: false,
          backdrop: `
            rgba(0,0,0,0.5)
            left top
            no-repeat
          `
        }).then(() => {
          isAlertVisible.current = false;
        });
      }
    };

    const handleOnline = () => {
      if (!isAlertVisible.current) return;
      Swal.fire({
        icon: "success",
        title: "اتصال برقرار شد",
        text: "شما دوباره به اینترنت متصل شدید.",
        confirmButtonText: "تأیید",
        timer: 2000,
        timerProgressBar: true
      });
      isAlertVisible.current = false;
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    // بررسی اولیه وضعیت اینترنت
    if (!navigator.onLine) handleOffline();

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  return null; // کامپوننت فقط Listener داره، چیزی رندر نمیشه
};

export default NetworkStatusAlert;
