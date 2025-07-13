"use client";

import React from "react";
import { BsList, BsPerson, BsBoxArrowRight } from "react-icons/bs";
import { FaUserCircle } from "react-icons/fa";
import ThemeToggle from "@/layout/ThemeToggle";
import Notifications from "@/layout/Notification";
import Cart from "@/layout/Cart";
import StatusWallet from "@/layout/wallet/StatusWallet";
import StatusKeys from "@/layout/key/statusKey";
import VipStatus from "@/layout/vip/StatusVip";
import { useRouter } from "next/navigation";

const NavbarDashboard = ({
  darkMode,
  toggleTheme,
  toggleSidebar,
  dropdownUser,
  setDropdownUser,
  userRef,
  userName,
  mobile,
  setShowLogoutModal,
}) => {
  const router = useRouter();

  return (
    <div className="navbar d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
      <BsList size={24} className="menu-icon" onClick={toggleSidebar} />
      <div className="navbar-icons d-flex align-items-center gap-3 position-relative">
        <ThemeToggle darkMode={darkMode} toggleTheme={toggleTheme} />
        <Notifications />
        <Cart />
        <div
          className="user-icon position-relative d-flex align-items-center gap-2"
          style={{ cursor: "pointer" }}
          onClick={() => setDropdownUser(!dropdownUser)}
          ref={userRef}
        >
          <BsPerson size={20} />
          {dropdownUser && (
            <div
              className="dropdown-box bg-white shadow rounded p-2 position-absolute"
              style={{ top: "50px", left: 0, minWidth: "200px", zIndex: 1000 }}
            >
              <div
                className="dropdown-item d-flex flex-column my-2 px-2"
                onClick={() => router.push("/user")}
                style={{ cursor: "pointer", minHeight: "100px" }}
              >
                <div className="d-flex align-items-center">
                  <FaUserCircle size={16} />
                  <span style={{ fontWeight: "500" }}>اطلاعات کاربری</span>
                </div>
                <span
                  style={{
                    color: "#6c757d",
                    fontSize: "1rem",
                    fontWeight: "bold",
                    marginTop: "6px",
                    marginRight: "22px",
                    userSelect: "none",
                  }}
                >
                  {userName || "تعریف نشده"} - {mobile || "تعریف نشده"}
                </span>
              </div>
              <hr className="hr-line my-1" style={{ borderTop: "1px solid #555" }} />
              <StatusWallet />
              <hr className="hr-line my-1" />
              <StatusKeys />
              <hr className="hr-line my-1" />
              <VipStatus />
              <hr className="hr-line my-1" />
              <div
                className="dropdown-item d-flex align-items-center gap-2 py-1 px-2 text-danger"
                onClick={() => setShowLogoutModal(true)}
                style={{ cursor: "pointer" }}
              >
                <BsBoxArrowRight size={16} />
                <span>خروج</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NavbarDashboard;