"use client";

import React, { useEffect, useState } from "react";
import {
  BsGridFill,
  BsBasket,
  BsFolder2,
  BsFileEarmarkText,
  BsMap,
  BsPerson,
} from "react-icons/bs";
import { FaCrown } from "react-icons/fa";
import { RiRobot2Fill } from "react-icons/ri";
import { IoClose } from "react-icons/io5";
import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";
import { useUser } from "@/context/UserContext";
import axios from "axios";

const API_BASE = "https://api.braintest.ir/v1";

const Sidebar = ({ sidebarOpen, toggleSidebar }) => {
  const router = useRouter();
  const { showLoader, hideLoader } = useLoading();
  const { user } = useUser();
  const isAdmin = user?.aliases?.some((alias) => alias.id === user.id);

  const [vipStatus, setVipStatus] = useState({
    active: false,
    label: "غیرفعال",
    badgeColor: "secondary",
  });

   const handleNavigate = (path) => {
    showLoader("در حال بارگذاری...");
    router.push(path);
        hideLoader();

  };

  useEffect(() => {
    const fetchVip = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;

      try {
        const res = await axios.get(`${API_BASE}/auth/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const vip = res.data.vip;
        const today = new Date();
        const expire = new Date(vip?.expire);
        if (vip?.mode && expire > today) {
          setVipStatus({
            active: true,
            label: "فعال",
            badgeColor: "warning", // نارنجی
          });
        }
      } catch (err) {
        console.error("خطا در دریافت VIP:", err);
      } finally {
        hideLoader();
      }
    };

    fetchVip();
  }, []);

 

  return (
    <div
      className={`sidebar position-fixed top-0 end-0 h-100 bg-light shadow transition ${
        sidebarOpen ? "translate-none" : "translate-sidebar"
      }`}
    >
      <div className="d-flex justify-content-end">
        <button
          onClick={toggleSidebar}
          className="border-0 bg-transparent text-dark fs-4 close"
          aria-label="بستن"
        >
          <IoClose />
        </button>
      </div>

      <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
        <div className="logo">
          <div>
            <img
              src="/images/logo (2).png"
              className="logo-pic light-logo"
              alt="BrainTest Logo"
            />
            <img
              src="/images/inverted_logo.png"
              className="logo-pic dark-logo"
              alt="BrainTest Logo"
            />
          </div>
          <h6 className="m-0 logo text-dark">BrainTest</h6>
        </div>
      </div>

      <ul className="nav-links list-unstyled px-3 mt-3">
        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/dashboard")}>
          <BsGridFill />
          <span className="text-dark" role="button">داشبورد</span>
        </li>

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/shop")}>
          <BsBasket />
          <span className="text-dark" role="button">خرید محصولات</span>
        </li>

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/vip")}>
          <FaCrown color={vipStatus.active ? "#FFA500" : "#888"} />
          <span className="text-dark" role="button">
            اشتراک VIP{" "}
            <span className={`badge bg-${vipStatus.badgeColor} ms-1`}>
              {vipStatus.label}
            </span>
          </span>
        </li>

        <div className="glass-bg p-2 mb-1">
          <ul className="list-unstyled m-0">
            <li className="d-flex align-items-center gap-2 mb-1" onClick={() => handleNavigate("/files")}>
              <BsFolder2 />
              <span className="text-dark" role="button">
                پرونده‌های من <span className="badge bg-primary ms-1">به‌زودی</span>
              </span>
            </li>

            <li className="d-flex align-items-center gap-2 mb-1" onClick={() => handleNavigate("/records")}>
              <BsFileEarmarkText />
              <span className="text-dark" role="button">آزمون‌های من</span>
            </li>

            <li className="d-flex align-items-center gap-2 mb-1" onClick={() => handleNavigate("/customer")}>
              <BsMap />
              <span className="text-dark" role="button">نقشه‌های شناخت من</span>
            </li>
          </ul>
        </div>

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/aliases")}>
          <BsPerson />
          <span className="text-dark" role="button">همکاران من</span>
        </li>
        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/payment-history")}>
          <BsPerson />
          <span className="text-dark" role="button">سابقه پرداخت‌های من</span>
        </li>

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/tools")}>
          <RiRobot2Fill />
          <span
            className="text-dark"
            role="button"
            style={{ fontSize: "12px", fontWeight: "bold" }}
          >
            ابزارهای هوش مصنوعی <span className="badge bg-primary ms-1">به‌زودی</span>
          </span>
        </li>

        <hr className="w-10" />
      </ul>
    </div>
  );
};

export default Sidebar;
