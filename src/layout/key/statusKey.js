"use client";

import React, { useEffect, useState } from "react";
import { BsKey } from "react-icons/bs";
import { useRouter } from "next/navigation";
import axios from '@/lib/axiosInstance';
import { useLoading } from "@/context/LoadingContext";

const API_BASE = "https://api.braintest.ir/v1";

const StatusKeys = () => {
  const [activeKeysCount, setActiveKeysCount] = useState(0);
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
        }
      } catch (error) {
        console.error("❌ خطا در دریافت تعداد کلیدها:", error.response?.data || error.message);
      }
    };

    fetchKeysCount();
  }, []);

  return (
    <div
      className="dropdown-item d-flex justify-content-between align-items-center py-1 px-2"
      onClick={() => {
        showLoader("در حال ورود به بخش کلیدها...");
        router.push("/key");
      }}
      style={{ cursor: "pointer" }}
    >
      <div className="d-flex align-items-center gap-2">
        <BsKey size={16} />
        <span>کلید</span>
      </div>

      <span className="text-muted small">{activeKeysCount}</span>
    </div>
  );
};

export default StatusKeys;
