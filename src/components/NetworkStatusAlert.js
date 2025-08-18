// components/GlobalNetworkToast.jsx
'use client';

import { useEffect, useRef } from "react";
import Swal from "sweetalert2";
import axios from "axios";

const GlobalNetworkToast = () => {
  const isAlertVisible = useRef(false);
  const toastQueue = useRef([]);

  const showToast = (type, title) => {
    const icons = {
      success: 'success',
      error: 'error',
      warning: 'warning',
      info: 'info'
    };

    const colors = {
      success: '#16a34a', // سبز
      error: '#dc2626',   // قرمز
      warning: '#f59e0b', // نارنجی
      info: '#2563eb'     // آبی
    };

    if (isAlertVisible.current) {
      toastQueue.current.push({ type, title });
      return;
    }

    isAlertVisible.current = true;

    Swal.fire({
      toast: true,
      position: 'bottom-end',
      showConfirmButton: false,
      timer: 4000,
      timerProgressBar: true,
      icon: icons[type] || 'info',
      title,
      background: 'rgba(0,0,0,0.85)',
      color: colors[type] || '#fff',
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    }).then(() => {
      isAlertVisible.current = false;
      if (toastQueue.current.length > 0) {
        const nextToast = toastQueue.current.shift();
        showToast(nextToast.type, nextToast.title);
      }
    });
  };

  // بررسی وضعیت اینترنت
  useEffect(() => {
    const handleOffline = () => showToast('error', 'اتصال اینترنت قطع شد!');
    const handleOnline = () => showToast('success', 'اتصال اینترنت برقرار شد.');

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    if (!navigator.onLine) handleOffline();

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  // هندل کردن تمام خطاهای axios
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        if (!navigator.onLine) {
          showToast('error', 'اتصال اینترنت قطع است.');
          return Promise.reject(error);
        }

        const status = error.response?.status;
        let msg = 'خطای ناشناخته رخ داد!';
        let type = 'warning';

        switch(status) {
          case 400: msg = 'درخواست نامعتبر!'; type='error'; break;
          case 401: msg = 'دسترسی غیرمجاز، لطفاً وارد شوید.'; type='warning'; break;
          case 403: msg = 'شما اجازه دسترسی به این بخش را ندارید.'; type='warning'; break;
          case 404: msg = 'موردی یافت نشد!'; type='info'; break;
          case 429: msg = 'درخواست زیاد! لطفاً کمی بعد دوباره امتحان کنید.'; type='warning'; break;
          default:
            if (status >= 500) { msg = 'خطای سرور رخ داده است.'; type='error'; }
            else msg = error.message || msg;
        }

        showToast(type, msg);
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  return null;
};

export default GlobalNetworkToast;
