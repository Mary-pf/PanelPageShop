'use client';

import { useRouter } from "next/navigation";
import React from "react";
import {
  BsList,
  BsPerson,
  BsBell,
  BsCart,
  BsWallet2,
  BsKey,
  BsStars,
  BsBoxArrowRight,
} from "react-icons/bs";
import { FaUserCircle } from "react-icons/fa";
import { PiSunLight, PiMoonStarsFill } from "react-icons/pi";

const Navbar = ({
  sidebarOpen,
  toggleSidebar,
  darkMode,
  toggleTheme,
  dropdownUser,
  toggleDropdownUser,
  dropdownNotif,
  toggleDropdownNotif,
  dropdownCart,
  toggleDropdownCart,
  notifications,
  cartItems,
  userRef,
  notifRef,
  cartRef,
}) => {
  const router = useRouter();

  return (
    <div
      className="navbar d-flex justify-content-between align-items-center px-3 py-2 border-bottom"
      dir="rtl"
    >
      {/* آیکون منو سمت راست */}
      <div
        className="menu-icon-wrapper"
        style={{ order: 2, cursor: "pointer" }}
      >
        <BsList size={24} onClick={toggleSidebar} />
      </div>

      {/* آیکون‌های دیگه سمت چپ */}
      <div
        className="navbar-icons d-flex align-items-center gap-3 position-relative"
        style={{ order: 1 }}
      >
        <div
          className="theme-toggle"
          style={{ cursor: "pointer" }}
          onClick={toggleTheme}
        >
          {darkMode ? <PiSunLight size={20} /> : <PiMoonStarsFill size={20} />}
        </div>

        <div
          className="notif-icon position-relative"
          style={{ cursor: "pointer" }}
          onClick={toggleDropdownNotif}
          ref={notifRef}
        >
          <BsBell size={20} />
          {dropdownNotif && (
            <div
              className="dropdown-box bg-white shadow rounded p-2 position-absolute"
              style={{ top: "50px", left: 0, minWidth: "200px", zIndex: 1000 }}
            >
              {notifications.length > 0 ? (
                notifications.map((notif, index) => (
                  <div key={index} className="dropdown-item">
                    {notif.message}
                  </div>
                ))
              ) : (
                <div className="dropdown-item text-muted">اعلان جدیدی نیست</div>
              )}
            </div>
          )}
        </div>

        <div
          className="cart-icon position-relative"
          style={{ cursor: "pointer" }}
          onClick={toggleDropdownCart}
          ref={cartRef}
        >
          <BsCart size={20} />
          {dropdownCart && (
            <div
              className="dropdown-box bg-white shadow rounded p-2 position-absolute"
              style={{ top: "50px", left: 0, minWidth: "220px", zIndex: 1000 }}
            >
              {cartItems.length === 0 ? (
                <p className="text-muted px-2">سبد خرید شما خالی است.</p>
              ) : (
                <>
                  <ul className="list-group list-group-flush">
                    {cartItems.map((item, index) => (
                      <li
                        key={index}
                        className="list-group-item d-flex justify-content-between align-items-center px-2"
                      >
                        <span>{item.name}</span>
                        <span className="badge bg-primary rounded-pill">
                          {item.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 d-grid px-2">
                    <button className="btn btn-success btn-sm">
                      تسویه حساب
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div
          className="user-icon position-relative"
          style={{ cursor: "pointer" }}
          onClick={toggleDropdownUser}
          ref={userRef}
        >
          <BsPerson size={20} />
          {dropdownUser && (
            <div
              className="dropdown-box bg-white shadow rounded p-2 position-absolute"
              style={{ top: "50px", left: 0, minWidth: "200px", zIndex: 1000 }}
            >
              <div className="dropdown-item d-flex align-items-center gap-2 py-1 px-2">
                <FaUserCircle size={16} />
                <span>اطلاعات کاربری</span>
              </div>
              <hr className="my-1" />
              <div className="dropdown-item d-flex align-items-center gap-2 py-1 px-2">
                <BsWallet2 size={16} />
                <span>کیف پول</span>
              </div>
              <hr className="my-1" />
              <div className="dropdown-item d-flex align-items-center gap-2 py-1 px-2">
                <BsKey size={16} />
                <span>کلید</span>
              </div>
              <hr className="my-1" />
              <div className="dropdown-item d-flex align-items-center gap-2 py-1 px-2">
                <BsStars size={16} />
                <span>اشتراک VIP</span>
              </div>
              <hr className="my-1" />
              <div className="dropdown-item d-flex align-items-center gap-2 py-1 px-2 text-danger">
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

export default Navbar;
