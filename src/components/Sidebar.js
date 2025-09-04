"use client";

import React from "react";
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

const Sidebar = ({ sidebarOpen, toggleSidebar }) => {
  const router = useRouter();
  const { showLoader, hideLoader } = useLoading();
  const { user } = useUser();

  // ✅ وضعیت VIP
  const vip = user?.vip;
  const today = new Date();
  const expire = vip?.expire ? new Date(vip.expire) : null;
  const vipActive = vip?.mode && expire && expire > today;

  const vipStatus = vipActive
    ? { label: "فعال", badgeColor: "warning" }
    : { label: "غیرفعال", badgeColor: "secondary" };

  const handleNavigate = (path) => {
    showLoader("در حال بارگذاری...");
    router.push(path);
    hideLoader();
    toggleSidebar(); // بستن سایدبار بعد از کلیک
  };

  return (
    <div
      className={`sidebar position-fixed top-0 h-100 bg-light shadow transition ${
        sidebarOpen ? "translate-none" : "translate-sidebar"
      }`}
    >
      {/* دکمه بستن */}
      <div className="d-flex justify-content-end">
        <button
          onClick={toggleSidebar}
          className="border-0 bg-transparent text-dark fs-4 close"
          aria-label="بستن"
        >
          <IoClose />
        </button>
      </div>

      {/* لوگو */}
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

      {/* لینک‌ها */}
      <ul className="nav-links list-unstyled px-3 mt-3">
        {/* داشبورد */}
        <li
          className="d-flex align-items-center gap-2 mb-1 glass-bg"
          onClick={() => handleNavigate("/dashboard")}
        >
          <BsGridFill />
          <span className="text-dark" role="button">
            داشبورد
          </span>
        </li>

        {/* فروشگاه */}
        <li
          className="d-flex align-items-center gap-2 mb-1 glass-bg"
          onClick={() => handleNavigate("/shop")}
        >
          <BsBasket />
          <span className="text-dark" role="button">
            خرید محصولات
          </span>
        </li>

        {/* VIP */}
        <li
          className="d-flex align-items-center gap-2 mb-1 glass-bg"
          onClick={() => handleNavigate("/vip")}
        >
          <FaCrown color={vipActive ? "#FFA500" : "#888"} />
          <span className="text-dark" role="button">
            اشتراک VIP{" "}
            <span className={`badge bg-${vipStatus.badgeColor} ms-1`}>
              {vipStatus.label}
            </span>
          </span>
        </li>

        {/* پرونده‌ها و آزمون‌ها */}
        <div className="glass-bg p-2 mb-1">
          <ul className="list-unstyled m-0">
            <li
              className="d-flex align-items-center gap-2 mb-1"
              style={{ cursor: "not-allowed" }}
            >
              <BsFolder2 />
              <span>
                پرونده‌های من{" "}
                <span className="badge bg-primary ms-1">به‌زودی</span>
              </span>
            </li>

            <li
              className="d-flex align-items-center gap-2 mb-1"
              onClick={() => handleNavigate("/records")}
            >
              <BsFileEarmarkText />
              <span className="text-dark" role="button">
                آزمون‌های من
              </span>
            </li>

            <li
              className="d-flex align-items-center gap-2 mb-1"
              onClick={() => handleNavigate("/Myroadmaps")}
            >
              <BsMap />
              <span className="text-dark" role="button">
                نقشه‌های شناخت من
              </span>
            </li>
          </ul>
        </div>

        {/* همکاران */}
        <li
          className="d-flex align-items-center gap-2 mb-1 glass-bg"
          onClick={() => handleNavigate("/aliases")}
        >
          <BsPerson />
          <span className="text-dark" role="button">
            همکاران من
          </span>
        </li>

        {/* سابقه پرداخت */}
        <li
          className="d-flex align-items-center gap-2 mb-1 glass-bg"
          onClick={() => handleNavigate("/payment-history")}
        >
          <BsPerson />
          <span className="text-dark" role="button">
            سابقه پرداخت‌های من
          </span>
        </li>

        {/* ابزارهای AI */}
        <li
          className="d-flex align-items-center gap-2 mb-1 glass-bg"
          // onClick={() => handleNavigate("/tools")}
          style={{ cursor: "not-allowed" }}
        >
          <RiRobot2Fill />
          <span
            className="text-dark"
            role="button"
            style={{ fontSize: "12px", fontWeight: "bold" }}
          >
            ابزارهای هوش مصنوعی{" "}
            <span className="badge bg-primary ms-1">به‌زودی</span>
          </span>
        </li>

        <hr className="w-10" />
      </ul>
    </div>
  );
};

export default Sidebar;
