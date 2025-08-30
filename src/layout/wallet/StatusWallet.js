"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BsWallet2, BsStarFill } from "react-icons/bs";
import axios from "axios";
import { useLoading } from "@/context/LoadingContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const StatusWallet = () => {
  const [walletBalance, setWalletBalance] = useState(0);
  const [vipExpireDate, setVipExpireDate] = useState(null);
  const [isVip, setIsVip] = useState(false);

  const router = useRouter();
  const { showLoader } = useLoading();

  const calculateRemainingDays = (expireDateStr) => {
    if (!expireDateStr) return null;
    const today = new Date();
    const expireDate = new Date(expireDateStr);
    if (isNaN(expireDate.getTime()) || expireDate < today) return null;
    const diffTime = expireDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  useEffect(() => {
    const fetchWallet = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;

      try {
        const res = await axios.get(`${API_BASE}/auth/`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 100000,
        });

        if (res.data.vip) {
          setIsVip(true);
          setWalletBalance(res.data.vip.wallet || 0);
          setVipExpireDate(res.data.vip.expire || null);
        } else {
          setIsVip(false);
          setWalletBalance(res.data.wallet || 0);
        }
      } catch (error) {
        console.error("❌ خطا در دریافت کیف پول:", error.message);
      }
    };

    fetchWallet();
  }, []);

  const remainingDays = calculateRemainingDays(vipExpireDate);

  return (
    <div
  className="dropdown-item d-flex justify-content-between align-items-center px-2"
  onClick={() => {
    if (isVip) return; // اگر VIP فعال است کاری انجام نده
    showLoader("لطفا صبر کنید ..");
    router.push("/shop");
  }}
  style={{
    cursor: isVip ? "not-allowed" : "pointer", // حالت غیرقابل کلیک برای VIP
    fontSize: "0.85rem",
    opacity: isVip ? 0.6 : 1, // می‌تونه کمی خاکستری بشه وقتی VIP است
  }}
  title={
    isVip
      ? `اشتراک VIP فعال، ${remainingDays} روز باقی‌مانده`
      : undefined
  }
>
  <div className="vertical-stack">
    <div className="d-flex align-items-center">
      <BsWallet2 size={18} />
      <span className="fw-semibold text-secondary small">
        {isVip ? "کیف پول VIP" : "کیف پول"}
      </span>
    </div>

    <div className="d-flex align-items-center">
      {isVip && (
        <BsStarFill
          size={14}
          color="#ffc107"
          className="ms-1"
          title={`اشتراک VIP فعال، ${remainingDays} روز باقی‌مانده`}
        />
      )}
      <span className="text-muted small">
        {walletBalance.toLocaleString()} تومان
      </span>
    </div>
  </div>
</div>

  );
};

export default StatusWallet;
