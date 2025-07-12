"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BsWallet2, BsStarFill } from "react-icons/bs";
import axios from "axios";

const API_BASE = "https://api.braintest.ir/v1";

const StatusWallet = () => {
  const [walletBalance, setWalletBalance] = useState(0);
  const [vipExpireDate, setVipExpireDate] = useState(null);
  const router = useRouter();

  const calculateRemainingDays = (expireDateStr) => {
    if (!expireDateStr) return null;
    const today = new Date();
    const expireDate = new Date(expireDateStr);
    if (isNaN(expireDate.getTime()) || expireDate < today) {
      return null;
    }
    const diffTime = expireDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : null;
  };

  useEffect(() => {
    const fetchWallet = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;

      try {
        const res = await axios.get(`${API_BASE}/auth/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setWalletBalance(res.data.wallet || 0);
        setVipExpireDate(res.data.vip?.expire || null);
      } catch (error) {
        console.error("❌ خطا در wallet:", error.message);
      }
    };

    fetchWallet();
  }, []);

  const remainingDays = calculateRemainingDays(vipExpireDate);

  return (
    <div
      className="dropdown-item d-flex justify-content-between align-items-center py-1 px-2"
      onClick={() => router.push("/wallet")}
      style={{ cursor: "pointer", fontSize: "0.85rem" }}
      title={remainingDays ? `اشتراک VIP فعال، ${remainingDays} روز باقی‌مانده` : undefined}
    >
      <div className="d-flex align-items-center gap-2">
        <BsWallet2 size={18} />
        <span>کیف پول</span>
      </div>

      <div className="d-flex align-items-center gap-1">
        {remainingDays && (
          <BsStarFill
          size={16}
          color="#FFD700"
          title={`اشتراک VIP فعال، ${remainingDays} روز باقی‌مانده`}
          style={{ marginRight: 4 }}
          />
        )}
        <span className="text-muted small">{walletBalance.toLocaleString()} تومان</span>
      </div>
    </div>
  );
};

export default StatusWallet;
