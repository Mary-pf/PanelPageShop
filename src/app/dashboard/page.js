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
import useRouteLoader from "@/hooks/useRouteLoader";
import Sidebar from "@/components/Sidebar";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const Dashboard = () => {
  useRouteLoader();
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
  

  const handleNavigate = (path) => {
    showLoader("در حال بارگذاری...");
    router.push(path);
  };

   useEffect(() => {
    if (loadingUser) {
      showLoader("در حال بارگذاری اطلاعات کاربر...");
    } else {
      hideLoader();
    }
  }, [loadingUser]);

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


const navigateWithLoading = (path, message = "در حال بارگذاری...") => {
  showLoader(message);
  router.push(path);
  setDropdownUser(false);
  hideLoader();
};

  const getShortName = (name) => {
    const words = name.split(" ");
    return words.length > 2 ? words.slice(0, 2).join(" ") + " ..." : name;
  };

   useEffect(() => {
      const prevClass = document.body.className;
  
      document.body.classList.remove("light");
      document.body.classList.add("dash-bg");
  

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
      <Sidebar sidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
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