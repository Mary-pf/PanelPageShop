"use client";

import React, { useEffect, useState } from "react";
import { BsKey } from "react-icons/bs";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useLoading } from "@/context/LoadingContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const StatusKeys = () => {
  const [activeKeysCount, setActiveKeysCount] = useState(null); // null = هنوز لود نشده
  const router = useRouter();
  const { showLoader } = useLoading();

  useEffect(() => {
    const fetchKeysCount = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;

      try {
        const res = await axios.get(`${API_BASE}/auth/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 100000,
        });

        if (res.data.keys !== undefined) {
          setActiveKeysCount(res.data.keys);
          localStorage.setItem("activeKeysCount", res.data.keys);
        } else {
          setActiveKeysCount(0); // اگر داده نداشت، 0
        }
      } catch (error) {
        console.error(
          "❌ خطا در دریافت تعداد کلیدها:",
          error.response?.data || error.message,
        );
        setActiveKeysCount(0);
      }
    };

    fetchKeysCount();
  }, []);

  const isDisabled = !activeKeysCount || activeKeysCount === 0;

  return (
    <div
      className={`dropdown-item d-flex justify-content-between align-items-center py-1 px-2 ${isDisabled ? "disabled" : ""}`}
      onClick={() => {
        if (isDisabled) return; // اگر غیرفعال، کلیک کاری نکند
        showLoader("در حال ورود به بخش کیف پول...");
        router.push("/shop");
      }}
      style={{
        cursor: isDisabled ? "not-allowed" : "pointer",
        opacity: isDisabled ? 0.5 : 1, // ظاهر غیرفعال
      }}
    >
      <div className="d-flex align-items-center gap-2">
        <BsKey size={16} />
        <span>کلید</span>
      </div>

      <span className="text-muted small">
        {isDisabled ? "برای شما فعال نیست" : activeKeysCount}
      </span>
    </div>
  );
};

export default StatusKeys;
