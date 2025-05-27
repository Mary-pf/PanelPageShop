import React, { useState } from "react";
import { BsStars } from "react-icons/bs";
import { useNavigate } from "react-router-dom";

const VipStatus = ({ vipExpireDate }) => {
  const navigate = useNavigate();
  const [vipStatus, setVipStatus] = useState(false);


  // تابع محاسبه تعداد روزهای باقی‌مانده از تاریخ انقضا تا امروز
  const calculateRemainingDays = (expireDateStr) => {
    if (!expireDateStr) return null; // اگر تاریخ نداشتیم

    const today = new Date();
    const expireDate = new Date(expireDateStr);

    // اگر تاریخ معتبر نیست یا گذشته
    if (isNaN(expireDate.getTime()) || expireDate < today) {
      return null;
    }

    const diffTime = expireDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays > 0 ? diffDays : null;
  };

  const remainingDays = calculateRemainingDays(vipExpireDate);
  const vipActive = remainingDays !== null;

  return (
    <div
      className="dropdown-item d-flex justify-content-between align-items-center py-1 px-2"
      onClick={() => navigate("/vip")}
      style={{ cursor: "pointer" }}
    >
      <div className="d-flex align-items-center gap-2">
        <BsStars size={16} />
        <span>اشتراک VIP</span>
      </div>
      <span className="text-muted small">
        {vipActive ? `${remainingDays} روز باقی‌مانده` : "غیرفعال"}
      </span>
    </div>
  );
};

export default VipStatus;
