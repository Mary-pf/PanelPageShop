// hooks/useRouteLoader.js
"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useLoading } from "@/context/LoadingContext";

export default function useRouteLoader() {
  const pathname = usePathname();
  const { showLoader, hideLoader } = useLoading();

  useEffect(() => {
    if (!pathname) return;

    showLoader("در حال بارگذاری صفحه...");
    const timer = setTimeout(() => {
      hideLoader();
    }, 500); // حداقل نیم‌ثانیه Loader بمونه (برای صفحات سریع)

    return () => clearTimeout(timer);
  }, [pathname]);
}
