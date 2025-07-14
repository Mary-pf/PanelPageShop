"use client";

import { useEffect } from "react";
import { useLoading } from "@/context/LoadingContext";

export default function GlobalLayoutClient({ children }) {
  const { hideLoader } = useLoading();

  useEffect(() => {
    const timeout = setTimeout(() => {
      hideLoader(); // مخفی‌سازی لودینگ بعد از رندر هر صفحه
    }, 300); // کمی تأخیر برای اطمینان

    return () => clearTimeout(timeout);
  }, []);

  return children;
}
