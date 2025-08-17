// components/GlobalNetworkToast.jsx
'use client';

import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import axios from "axios";

const GlobalNetworkToast = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const toastRef = useRef(null);
  const isAlertVisible = useRef(false);

  // کانفیگ toast SweetAlert2
  const showToast = (icon, title) => {
    Swal.fire({
      toast: true,
      position: 'bottom-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      icon,
      title,
      background: 'rgba(0,0,0,0.85)',
      color: '#fff',
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });
  };

  // بررسی وضعیت اینترنت
  useEffect(() => {
    const handleOffline = () => {
      setIsOnline(false);
      showToast('error', 'اتصال اینترنت قطع شد!');
    };
    const handleOnline = () => {
      setIsOnline(true);
      showToast('success', 'اتصال اینترنت برقرار شد.');
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    if (!navigator.onLine) handleOffline();

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  // بررسی خطاهای سرور
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        if (!navigator.onLine) return Promise.reject(error); // اینترنت قطع است
        if (!isAlertVisible.current) {
          isAlertVisible.current = true;
          showToast('warning', 'خطا در اتصال به سرور!');
          setTimeout(() => {
            isAlertVisible.current = false;
          }, 3000);
        }
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  return null;
};

export default GlobalNetworkToast;
