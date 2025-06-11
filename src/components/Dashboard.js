'use client';

import React, { useState, useEffect, useRef } from "react";
import {
  BsGridFill,
  BsBasket,
  BsFolder2,
  BsFileEarmarkText,
  BsMap,
  BsList,
  BsPerson,
  BsBoxArrowRight,
} from "react-icons/bs";
import { RiRobot3Line, RiRobot2Fill } from "react-icons/ri";
import { FaCrown, FaUserCircle } from "react-icons/fa";
import { useRouter } from "next/navigation";
import VipStatus from "@/layout/vip/StatusVip";
import StatusKeys from "@/layout/key/statusKey";
import StatusWallet from "@/layout/wallet/StatusWallet";
import Cart from "@/layout/Cart";
import Notifications from "@/layout/Notification";
import ThemeToggle from "@/layout/ThemeToggle";
import Link from "next/link";

const Dashboard = () => {
  const [userName, setUserName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownUser, setDropdownUser] = useState(false);
  const [dropdownCart, setDropdownCart] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const router = useRouter(); // اینجا تغییر دادم اسم متغیر رو

  const userRef = useRef(null);
  const notifRef = useRef(null);
  const cartRef = useRef(null);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleTheme = () => setDarkMode(!darkMode);
  const toggleDropdownUser = () => {
    setDropdownUser(!dropdownUser);
    setDropdownCart(false);
  };

  // مثال تابع اضافه کردن به سبد خرید
  const addToCart = (product) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === product.id);
      if (existing) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      } else {
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
  };

  const getShortName = (name) => {
    const words = name.split(" ");
    return words.length > 2 ? words.slice(0, 2).join(" ") + " ..." : name;
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userRef.current && !userRef.current.contains(event.target)) {
        setDropdownUser(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        // setDropdownNotif(false); // اگر این state دارید فعال کنید
      }
      if (cartRef.current && !cartRef.current.contains(event.target)) {
        setDropdownCart(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") setDarkMode(true);
  }, []);

  useEffect(() => {
    document.body.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    if (storedName) setUserName(storedName);
  }, []);

  return (
    <div
      className={`dashboard-container ${sidebarOpen ? "sidebar-open" : ""}`}
      dir="rtl"
    >
      {/* Sidebar */}
      <div
        className={`sidebar position-fixed top-0 end-0 h-100 bg-light shadow transition ${
          sidebarOpen ? "translate-none" : "translate-sidebar"
        }`}
      >
        {/* ... باقی کد sidebar */}
      </div>

      {sidebarOpen && <div className="overlay" onClick={toggleSidebar}></div>}

      {/* Main Content */}
      <div className="main-content">
        {/* Navbar */}
        <div className="navbar d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
          <BsList size={24} className="menu-icon" onClick={toggleSidebar} />
          <div className="navbar-icons d-flex align-items-center gap-3 position-relative">
            <ThemeToggle darkMode={darkMode} toggleTheme={toggleTheme} />
            <Notifications />
            <Cart />

            {/* User Dropdown */}
            <div
              className="user-icon position-relative d-flex align-items-center gap-2"
              style={{ cursor: "pointer" }}
              onClick={toggleDropdownUser}
              ref={userRef}
            >
              <BsPerson size={20} />
              {userName && (
                <span className="user-name-text">{getShortName(userName)}</span>
              )}

              {dropdownUser && (
                <div
                  className="dropdown-box bg-white shadow rounded p-2 position-absolute"
                  style={{
                    top: "50px",
                    left: 0,
                    minWidth: "200px",
                    zIndex: 1000,
                  }}
                >
                  <div
                    className="dropdown-item d-flex align-items-center gap-2 py-1 px-2"
                    onClick={() => router.push("/user")}
                    style={{ cursor: "pointer" }}
                  >
                    <FaUserCircle size={16} />
                    <span>اطلاعات کاربری</span>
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
                    onClick={() => {
                      // فرضا تابع خروج از سیستم رو اینجا صدا می‌زنی
                      router.push("/logout"); // اینجا به جای navigate از router.push استفاده کن
                    }}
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

        {/* Content */}
        <div className="content p-3">
          <h4>خوش آمدید به BrainTest</h4>
          <p>محتوای داشبورد اینجا قرار می‌گیرد...</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
