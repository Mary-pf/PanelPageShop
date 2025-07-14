"use client";

import React, { useEffect, useState } from "react";
import { BsStars } from "react-icons/bs";
import { FaMedal } from "react-icons/fa";
import { useRouter } from "next/navigation";
import axios from '@/lib/axiosInstance';
import { useLoading } from "@/context/LoadingContext";

const API_BASE = "https://api.braintest.ir/v1";

const vipModes = {
  1: "bronze",
  2: "silver",
  3: "gold",
};

const vipStyles = {
  gold: {
    label: "طلایی",
    bgColor: "#FFD70022",
    textColor: "#B8860B",
    medalColor: "#FFD700",
  },
  silver: {
    label: "نقره‌ای",
    bgColor: "#C0C0C022",
    textColor: "#808080",
    medalColor: "#C0C0C0",
  },
  bronze: {
    label: "برنزی",
    bgColor: "#CD7F3222",
    textColor: "#8B4513",
    medalColor: "#CD7F32",
  },
};

const VipStatus = () => {
  const router = useRouter();
  const { showLoader } = useLoading();
  const [vipExpireDate, setVipExpireDate] = useState(null);
  const [vipType, setVipType] = useState(null);

  useEffect(() => {
    const fetchVip = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;

      try {
        const res = await axios.get(`${API_BASE}/auth/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 100000
        });

        const vipData = res.data.vip;
        if (vipData && vipData.expire && vipData.mode) {
          setVipExpireDate(vipData.expire);
          setVipType(vipModes[vipData.mode] || null);
        } else {
          setVipExpireDate(null);
          setVipType(null);
        }
      } catch (error) {
        console.error("❌ خطا در دریافت vip:", error.response?.data || error.message);
      }
    };

    fetchVip();
  }, []);

  const calculateRemainingDays = (expireDateStr) => {
    if (!expireDateStr) return null;
    const today = new Date();
    const expireDate = new Date(expireDateStr);
    if (isNaN(expireDate.getTime()) || expireDate < today) return null;
    const diffTime = expireDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : null;
  };

  const remainingDays = calculateRemainingDays(vipExpireDate);
  const vipActive = remainingDays !== null;
  const vipInfo = vipActive && vipType ? vipStyles[vipType] : null;

  return (
    <div
      className="dropdown-item d-flex justify-content-between align-items-center py-1 px-2 rounded"
      onClick={() => {
        showLoader("در حال ورود به بخش VIP...");
        router.push("/vip");
      }}
      style={{
        cursor: "pointer",
        backgroundColor: vipInfo?.bgColor || "transparent",
        transition: "all 0.3s ease",
      }}
    >
      <div className="d-flex align-items-center gap-1">
        <div>
          <span
            className="vip-title"
            style={{ color: vipInfo?.textColor || "#333" }}
          >
            <FaMedal
              size={16}
              color={vipInfo?.medalColor}
              title={`اشتراک ${vipInfo?.label}`}
              style={{ verticalAlign: "middle" }}
            />
            {" "}اشتراک VIP
          </span>

          <span
            className="vip-subtext"
            style={{ color: vipInfo?.textColor || "#888", textAlign: "center" }}
          >
            {vipActive ? `${remainingDays} روز باقی‌مانده` : "غیرفعال"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default VipStatus;
