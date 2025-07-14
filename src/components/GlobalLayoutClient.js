'use client';

import { useEffect } from "react";
import { useLoading } from "@/context/LoadingContext";

export default function GlobalLayoutClient({ children }) {
  const { hideLoader } = useLoading();

  useEffect(() => {
    hideLoader(); // به محض رندر شدن هر صفحه، لودینگ رو مخفی
  }, []);

  return children;
}
