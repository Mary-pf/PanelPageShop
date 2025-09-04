'use client';
import dynamic from "next/dynamic";
import React, { useState, useEffect, useRef } from "react";
import { BsGridFill, BsPerson, BsList, BsBoxArrowRight } from "react-icons/bs";
import { FaUserCircle } from "react-icons/fa";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Button, Modal } from "react-bootstrap";
import Calendar from "react-calendar";
const DashboardContent = dynamic(() => import("./DashboardContent"), { ssr: false });
import ThemeToggle from "@/layout/ThemeToggle";
import Notifications from "@/layout/Notification";
import Cart from "@/layout/Cart";
import VipStatus from "@/layout/vip/StatusVip";
import StatusKeys from "@/layout/key/statusKey";
import StatusWallet from "@/layout/wallet/StatusWallet";
import ConfirmModal from "@/components/ConfirmModal";
import {
  BsBasket,
  BsFolder2,
  BsFileEarmarkText,
  BsMap,
} from "react-icons/bs";
import { FaCrown } from "react-icons/fa";
import { RiRobot3Line, RiRobot2Fill } from "react-icons/ri";
import { IoClose } from "react-icons/io5";
// import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";
import { useUser } from '@/context/UserContext';
import 'react-calendar/dist/Calendar.css';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const Dashboard = () => {
  const [userName, setUserName] = useState("");
  const { user, loadingUser, logout } = useUser();
  const [mobile, setMobile] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dropdownUser, setDropdownUser] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [darkMode, setDarkMode] = useState(false);
  

  const router = useRouter();
  const userRef = useRef(null);
const { showLoader, hideLoader } = useLoading();
    const isAdmin = user?.aliases?.some(alias => alias.id === user.id);
  

  const handleNavigate = async (path) => {
    showLoader("در حال بارگذاری...");
    await router.push(path); // منتظر بماند تا مسیر تغییر کند
    hideLoader(); // بعد از تغییر مسیر
  };


  //  useEffect(() => {
  //   if (loadingUser) {
  //     showLoader("در حال بارگذاری اطلاعات کاربر...");
  //   } else {
  //     hideLoader();
  //   }
  // }, [loadingUser]);

  // useEffect(() => {
  //   const fetchUserData = async () => {
  //     try {
  //       const token = localStorage.getItem("loginToken");
  //       if (!token) {
  //         router.push("/");
  //         return;
  //       }
  //       const res = await axios.get("https://api.braintest.ir/v1/auth", {
  //         headers: { Authorization: `Bearer ${token}` },
  //       });
  //       const data = res.data;
  //       setUserName(data.name || "");
  //       setMobile(data.mobile || "");
  //     } catch (error) {
  //       console.error("خطا در دریافت اطلاعات کاربر:", error);
  //     }finally {
  //     hideLoader();
  //   }
  //   };
  //   fetchUserData();
  // }, [router]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const toggleDropdownUser = () => {
    setDropdownUser(!dropdownUser);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userRef.current && !userRef.current.contains(event.target)) {
        setDropdownUser(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") setDarkMode(true);
  }, []);

  useEffect(() => {
    document.body.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const handleLogout = () => {
  logout();
  router.push("/");
};


const navigateWithLoading = async (path, message = "در حال بارگذاری...") => {
  showLoader(message);
  await router.push(path);
  setDropdownUser(false);
  hideLoader();
};


  const getShortName = (name) => {
    const words = name.split(" ");
    return words.length > 2 ? words.slice(0, 2).join(" ") + " ..." : name;
  };

   useEffect(() => {
      // ذخیره کلاس قبلی body
      const prevClass = document.body.className;
  
      // حذف کلاس light و اضافه کردن کلاس مخصوص صفحه سبد خرید
      document.body.classList.remove("light");
      document.body.classList.add("dash-bg");
  
      // هنگام خروج از صفحه کلاس ها را به حالت قبل برگردان
      return () => {
        document.body.className = prevClass;
      };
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
          <li
            className="d-flex align-items-center gap-2 mb-1 glass-bg"
            onClick={() => handleNavigate("/dashboard")}
          >
            <BsGridFill />
            <span className="text-dark" role="button">
              داشبورد
            </span>
          </li>

          <li
            className="d-flex align-items-center gap-2 mb-1 glass-bg"
            onClick={() => handleNavigate("/shop")}
          >
            <BsBasket />
            <span className="text-dark" role="button">
              خرید محصولات
            </span>
          </li>

          <li
            className="d-flex align-items-center gap-2 mb-1 glass-bg"
            onClick={() => handleNavigate("/vip")}
          >
            <FaCrown />
            <span className="text-dark" role="button">
              اشتراک VIP{" "}
              <span className="badge bg-secondary ms-1">غیرفعال</span>
            </span>
          </li>

          <div className="glass-bg p-2 mb-1">
            <ul className="list-unstyled m-0">
              <li
                className="d-flex align-items-center gap-2 mb-1 text-muted"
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

          <li
            className="d-flex align-items-center gap-2 mb-1 glass-bg"
            onClick={() => handleNavigate("/aliases")}
          >
            <BsPerson />
            <span className="text-dark" role="button">
              همکاران من
            </span>
          </li>

          <li
            className="d-flex align-items-center gap-2 mb-1 glass-bg"
            onClick={() => handleNavigate("/payment-history")}
          >
            <BsPerson />
            <span className="text-dark" role="button">
              سابقه پرداخت‌های من
            </span>
          </li>

          {/* <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/ai")}>
                <RiRobot3Line />
                <span className="text-dark" role="button">چت هوشمند</span>
              </li> */}

          <li
            className="d-flex align-items-center gap-2 mb-1 glass-bg"
            onClick={() => handleNavigate("/tools")}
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

      {sidebarOpen && <div className="overlay" onClick={toggleSidebar}></div>}

      {/* Main Content */}
      <div className="main-content">
        {/* Navbar */}
        <div
          className="navbar d-flex justify-content-between align-items-center px-3 py-2 border-bottom"
          style={{ zIndex: 1000 }}
        >
          <BsList size={24} className="menu-icon" onClick={toggleSidebar} />
          <div className="navbar-icons d-flex align-items-center gap-3 position-relative">
            <ThemeToggle
              darkMode={darkMode}
              toggleTheme={() => setDarkMode(!darkMode)}
            />
            <Notifications />
            <Cart onClick={() => router.push("/cart")} />

            <div
              className="user-icon position-relative d-flex align-items-center gap-2 ms-4"
              style={{ cursor: "pointer" }}
              onClick={toggleDropdownUser}
              ref={userRef}
            >
              <BsPerson size={20} />
              {dropdownUser && (
                <div
                  className={`dropdown-box custom-dropdown ${darkMode ? "dark" : "light"} position-absolute`}
                  style={{ top: "50px", left: 0, zIndex: 1000 }}
                >
                  <div
                    className="dropdown-item-box"
                    onClick={() => navigateWithLoading("/user")}
                  >
                    <div className="d-flex align-items-center gap-1">
                      <FaUserCircle size={18} />
                      <span className="fw-semibold">اطلاعات کاربری</span>
                    </div>
                    <span className="user-details">
                      {user?.name} - {user?.mobile}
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
                    onClick={() => {
                      setShowLogoutModal(true);
                    }}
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
        <DashboardContent
          darkMode={darkMode}
          showCalendarModal={showCalendarModal}
          setShowCalendarModal={setShowCalendarModal}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
        />

        {/* مودال تقویم */}
        <Modal
          show={showCalendarModal}
          onHide={() => setShowCalendarModal(false)}
          centered
          size="lg"
          dialogClassName="rounded-4"
        >
          <Modal.Header closeButton>
            <Modal.Title>تقویم کاری</Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: "#1e293b" }}>
            <Calendar
              onChange={setSelectedDate}
              value={selectedDate}
              locale="fa-IR"
              className="rounded-4 shadow-lg"
            />
            <div
              className="mt-4 text-center"
              style={{
                fontWeight: "700",
                color: "#60a5fa",
                fontSize: "1.3rem",
              }}
            >
              تاریخ انتخاب‌شده: {selectedDate.toLocaleDateString("fa-IR")}
            </div>
          </Modal.Body>
          <Modal.Footer style={{ borderTop: "1px solid #2563eb" }}>
            <Button
              variant="outline-primary"
              onClick={() => setShowCalendarModal(false)}
              style={{ fontWeight: "600" }}
            >
              بستن
            </Button>
          </Modal.Footer>
        </Modal>

        {/* مودال تایید خروج */}
        {showLogoutModal && (
          <ConfirmModal
            show={showLogoutModal}
            onHide={() => setShowLogoutModal(false)}
            onConfirm={() => {
              setShowLogoutModal(false);
              handleLogout();
            }}
            title="خروج از حساب"
            message="آیا مطمئن هستی که می‌خوای از حساب خارج بشی؟"
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;