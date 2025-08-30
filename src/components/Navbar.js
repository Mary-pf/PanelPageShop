"use client";

import React, { useState, useEffect, useRef } from "react";
import { BsList, BsPerson, BsBoxArrowRight } from "react-icons/bs";
import { FaUserCircle } from "react-icons/fa";
import { useRouter } from "next/navigation";

import ThemeToggle from "@/layout/ThemeToggle";
import Notifications from "@/layout/Notification";
import Cart from "@/layout/Cart";
import VipStatus from "@/layout/vip/StatusVip";
import StatusKeys from "@/layout/key/statusKey";
import StatusWallet from "@/layout/wallet/StatusWallet";
import ConfirmModal from "@/components/ConfirmModal";
import { useLoading } from "@/context/LoadingContext";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const Navbar = ({ darkMode, toggleDarkMode }) => {
  const [userName, setUserName] = useState("");
  const [mobile, setMobile] = useState("");
  const [dropdownUser, setDropdownUser] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const router = useRouter();
  const userRef = useRef(null);
  const { showLoader, hideLoader } = useLoading();

  useEffect(() => {
    const fetchUserData = async () => {
      showLoader("در حال دریافت اطلاعات...");
      try {
        const token = localStorage.getItem("loginToken");
        if (!token) {
          hideLoader();
          return router.push("/");
        }

        const res = await fetch(`${API_BASE}/auth/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch user data");

        const data = await res.json();
        setUserName(data.name || "");
        setMobile(data.mobile || "");
      } catch (error) {
        console.error("خطا در دریافت اطلاعات کاربر:", error);
      } finally {
        hideLoader();
      }
    };

    fetchUserData();
  }, [router, showLoader, hideLoader]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userRef.current && !userRef.current.contains(event.target)) {
        setDropdownUser(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdownUser = () => setDropdownUser(!dropdownUser);

  const logoutHandler = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) return router.push("/");
    try {
      await fetch(`${API_BASE}/auth/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.clear();
      router.push("/");
    } catch (error) {
      console.error("خطا هنگام خروج:", error);
      localStorage.clear();
      router.push("/");
    }
  };

  const navigateWithLoading = (path, message = "در حال بارگذاری...") => {
    showLoader(message);
    router.push(path);
    setDropdownUser(false);
  };

  return (
    <>
      <nav
        className="navbar d-flex justify-content-between align-items-center px-3 py-2 border-bottom"
        dir="rtl"
      >
        <BsList size={24} className="menu-icon" />
        <div className="navbar-icons d-flex align-items-center gap-3 position-relative">
          <ThemeToggle darkMode={darkMode} toggleTheme={toggleDarkMode} />
          <Notifications />
          <Cart />
          <div
            className="user-icon position-relative d-flex align-items-center gap-2"
            style={{ cursor: "pointer" }}
            onClick={toggleDropdownUser}
            ref={userRef}
          >
            <BsPerson size={20} />
            {dropdownUser && (
              <div
                className={`dropdown-box custom-dropdown ${
                  darkMode ? "dark" : "light"
                } position-absolute`}
                style={{ top: "50px", left: 0, zIndex: 1000 }}
              >
                <div
                  className="dropdown-item-box"
                  onClick={() =>
                    navigateWithLoading("/user", "در حال ورود به اطلاعات کاربری")
                  }
                >
                  <div className="d-flex align-items-center gap-1">
                    <FaUserCircle size={18} />
                    <span className="fw-semibold">اطلاعات کاربری</span>
                  </div>
                  <span className="user-details">
                    {userName || "تعریف نشده"} - {mobile || "تعریف نشده"}
                  </span>
                </div>

                <hr className="dropdown-divider" />
                <div className="dropdown-item-box">
                  <StatusWallet />
                </div>
                <hr className="dropdown-divider" />
                <div className="dropdown-item-box">
                  <StatusKeys />
                </div>
                <hr className="dropdown-divider" />
                <div className="dropdown-item-box">
                  <VipStatus />
                </div>
                <hr className="dropdown-divider" />

                <div
                  className="dropdown-item-box logout-item"
                  onClick={() => setShowLogoutModal(true)}
                >
                  <BsBoxArrowRight size={16} />
                  <span>خروج</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {showLogoutModal && (
          <ConfirmModal
            show={showLogoutModal}
            onHide={() => setShowLogoutModal(false)}
            onConfirm={() => {
              setShowLogoutModal(false);
              logoutHandler();
              showLoader("در حال خروج...");
            }}
            title="خروج از حساب"
            message="آیا مطمئن هستی که می‌خوای از حساب خارج بشی؟"
          />
        )}
      </nav>
    </>
  );
};

export default Navbar;
