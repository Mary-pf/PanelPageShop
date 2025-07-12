'use client';


import React, { useState, useEffect, useRef } from "react";
import {
  BsGridFill,
  BsFileEarmarkText,
  BsMap,
  BsBasket,
  BsRobot,
  BsFolder2,
  BsPerson,
  BsCart,
  BsList,
  BsKey,
  BsStars,
  BsBoxArrowRight,
  BsArrowCounterclockwise,
} from "react-icons/bs";

import { RiRobot3Line, RiRobot2Fill } from "react-icons/ri";

import { FaCalendarAlt, FaClock, FaCrown, FaGift, FaMoneyBillWave, FaRedo, FaUndoAlt, FaUser, FaUsers } from "react-icons/fa";
import { FaUserCircle } from "react-icons/fa";
import { PiSunLight, PiMoonStarsFill } from "react-icons/pi";
import Link from "next/link";
import { useRouter } from "next/navigation";  // توجه: توی app router اینه
import VipStatus from "@/layout/vip/StatusVip";
import StatusKeys from "@/layout/key/statusKey";
import StatusWallet from "@/layout/wallet/StatusWallet";
import Cart from "@/layout/Cart";
// import UserMenuMobile from '../layout/UserMenuMobile';
import Notifications from "@/layout/Notification";
import ThemeToggle from "@/layout/ThemeToggle";
import ConfirmModal from "@/components/ConfirmModal";
// import Form from "react-bootstrap/Form";
import axios from "axios";
import dynamic from "next/dynamic";
import { Button, Modal } from "react-bootstrap";
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });
import 'react-calendar/dist/Calendar.css';
import Calendar from "react-calendar";
import { MdEvent } from "react-icons/md";



const Dashboard = () => {
  const [userName, setUserName] = useState("");
  const [mobile, setMobile] = useState("");  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownUser, setDropdownUser] = useState(false);
  const [dropdownCart, setDropdownCart] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [initialData, setInitialData] = useState({});
    const [showCalendarModal, setShowCalendarModal] = useState(false);
const [selectedDate, setSelectedDate] = useState(new Date());


  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const [darkMode, setDarkMode] = useState(false);
  const toggleTheme = () => setDarkMode(!darkMode);

  const [cartItems, setCartItems] = useState([]);
const router = useRouter();

  //  const vipActive = true;
  // const remainingDays = 12;

  const userRef = useRef(null);
  const notifRef = useRef(null);
  const cartRef = useRef(null);

  useEffect(() => {
    // بارگذاری اطلاعات کاربر از API
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        // if (!token) {
        //   router.push("/");
        //   return;
        // }

        const res = await axios.get("https://api.braintest.ir/v1/auth", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = res.data;
        
        setUserName(data.name || "");
        setMobile(data.mobile || "");
        
        setInitialData({
          userName: data.name || "",
          mobile: data.mobile || "",
        });        
      } catch (error) {
        console.error("خطا در دریافت اطلاعات کاربر:", error);
      }
    };

    fetchUserData();
  }, [router]);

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

  //   useEffect(() => {
  //     // اضافه کردن یک نوتیف نمونه برای تست
  //     setNotifications([{ message: "این یک اعلان تستی است" }]);
  //   }, []);

  // اطلاعات در دراپدون

  useEffect(() => {
    // فرضاً از localStorage
    const balance = localStorage.getItem("walletBalance");
    const keys = localStorage.getItem("activeKeysCount");
    const vip = localStorage.getItem("vipStatus");

    if (balance) setWalletBalance(Number(balance));
    if (keys) setActiveKeysCount(Number(keys));
    if (vip) setVipStatus(vip === "true");
  }, []);

  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, []);

//   useEffect(() => {
//     const fetchNotifications = async () => {
//   try {
//     const res = await fetch("http://localhost:3000/notifications", {
//       headers: {
//         Authorization: `Bearer YOUR_TOKEN_HERE`,
//       },
//     });

//     if (!res.ok) {
//       const text = await res.text(); // برای دیباگ
//       console.error("HTTP Error:", res.status, text);
//       return;
//     }

//     const data = await res.json();
//     setNotifications(data);
//   } catch (error) {
//     console.error("خطا در گرفتن اعلان‌ها:", error);
//   }
// };


//     fetchNotifications();
//   }, []);

  const toggleDropdownUser = () => {
    setDropdownUser(!dropdownUser);
    // setDropdownNotif(false);
    setDropdownCart(false);
  };

  // const getShortName = (name) => {
  //   const words = name.trim().split(" ");
  //   if (words.length <= 2) return name;
  //   return `${words[0]} ${words[1]}...`;
  // };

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
        setDropdownNotif(false);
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
    if (storedName) {
      setUserName(storedName);
    }
  }, []);

  const logoutHandler = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/");
      return;
    }
  
    try {
      await axios.delete("https://api.braintest.ir/v1/auth/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      // حذف اطلاعات کاربر از localStorage
      localStorage.removeItem("token");
      localStorage.removeItem("userName");
      localStorage.removeItem("walletBalance");
      localStorage.removeItem("activeKeysCount");
      localStorage.removeItem("vipStatus");
  
      // هدایت به صفحه ورود
      router.push("/");
    } catch (error) {
      console.error("خطا هنگام خروج:", error);
  
      // حتی اگر درخواست به سرور شکست خورد، باز هم کاربر رو خارج کن
      localStorage.removeItem("token");
      router.push("/");
    }
  };

  function InfoCard({ icon, title, value, isProgress = false, percent = 0, isClickable = false, onClick }) {
    return (
      <div className="col-md-3 col-sm-6">
        <div
          className="card p-3 h-100 border-0 shadow-sm rounded-4 position-relative bg-white"
          style={{ transition: "all 0.3s", cursor: isClickable ? "pointer" : "default" }}
          onClick={isClickable ? onClick : undefined}
        >
          <div className="d-flex gap-3 align-items-start">
            <div className="icon-box rounded-circle d-flex justify-content-center align-items-center"
                 style={{ width: "40px", height: "40px", backgroundColor: "#eef2ff", color: "#3b82f6", fontSize: "1.2rem" }}>
              {icon}
            </div>
  
            <div className="flex-grow-1">
              <div className="fw-semibold small text-secondary">{title}</div>
              {isProgress ? (
                <>
                  <div className="fw-bold">{value}</div>
                  <div className="progress mt-1" style={{ height: "4px" }}>
                    <div className="progress-bar bg-success" style={{ width: `${percent}%` }} />
                  </div>
                </>
              ) : (
                <div className="fw-bold text-info">{value}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  
  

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
          <button
            onClick={toggleSidebar}
            className="btn-close"
            aria-label="بستن"
          ></button>
        </div>
        <ul className="nav-links list-unstyled px-3 mt-3">
          <li className="d-flex align-items-center gap-2 mb-1">
            <BsGridFill />
            <Link href="/" className="text-decoration-none text-dark">
              داشبورد
            </Link>
          </li>
          <hr
            className="align-start my-1"
            style={{ width: "20px", border: "1px solid black" }}
          />

          <li className="d-flex align-items-center gap-2 mb-1">
            <BsBasket />
            <Link href="/shop" className="text-decoration-none text-dark">
              خرید محصولات
            </Link>
          </li>
          <hr
            className="align-start my-1"
            style={{ width: "20px", border: "1px solid black" }}
          />

          <li className="d-flex align-items-center gap-2 mb-1">
            <FaCrown />
            <Link href="/vip" className="text-decoration-none text-dark">
              اشتراک VIP
              <span className="badge bg-Secondary ms-1">غیرفعال</span>
            </Link>
          </li>
          <hr
            className="align-start my-1"
            style={{ width: "20px", border: "1px solid black" }}
          />

          <li className="d-flex align-items-center gap-2 mb-1">
            <BsFolder2 />
            <Link href="#" className="text-decoration-none text-dark">
              پرونده‌های من
              <span className="badge bg-primary ms-1">جدید</span>
            </Link>
          </li>
          <hr
            className="align-start my-1"
            style={{ width: "20px", border: "1px solid black" }}
          />

          <li className="d-flex align-items-center gap-2 mb-1">
            <BsFileEarmarkText />
            <Link href="/records" className="text-decoration-none text-dark">
              آزمون‌های من
            </Link>
          </li>
          <hr
            className="align-start my-1"
            style={{ width: "20px", border: "1px solid black" }}
          />

          <li className="d-flex align-items-center gap-2 mb-1">
            <BsMap />
            <Link href="/customer" className="text-decoration-none text-dark">
              نقشه‌های شناخت من
            </Link>
          </li>
          <hr
            className="align-start my-1"
            style={{ width: "20px", border: "1px solid black" }}
          />

          <li className="d-flex align-items-center gap-2 mb-1">
            <RiRobot3Line />
            <Link href="/ai" className="text-decoration-none text-dark">
              چت هوشمند
            </Link>
          </li>
          <hr
            className="align-start my-1"
            style={{ width: "20px", border: "1px solid black" }}
          />

          <li className="d-flex align-items-center gap-2 mb-1">
            <RiRobot2Fill />
            <Link
              href="#"
              className="text-decoration-none text-dark"
              style={{ fontSize: "12px", fontWeight: "bold" }}
            >
              ابزارهای هوش مصنوعی
              <span className="badge bg-primary ms-1">جدید</span>
            </Link>
          </li>
          <hr className="w-10" />
        </ul>
      </div>

      {sidebarOpen && <div className="overlay" onClick={toggleSidebar}></div>}

      {/* Main Content */}
      <div className="main-content">
        {/* Navbar */}
        <div className="navbar d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
          <BsList size={24} className="menu-icon" onClick={toggleSidebar} />
          <div className="navbar-icons d-flex align-items-center gap-3 position-relative">
            {/* Theme Toggle */}
            <ThemeToggle darkMode={darkMode} toggleTheme={toggleTheme} />

            {/* Notification */}
            <Notifications />

            {/* Cart */}
            <Cart />
            {/* User */}
            <div
              className="user-icon position-relative d-flex align-items-center gap-2"
              style={{ cursor: "pointer" }}
              onClick={toggleDropdownUser}
              ref={userRef}
            >
              <BsPerson size={20} />
              {/* {userName && (
                <span className="user-name-text">{getShortName(userName)}</span>
              )} */}

{dropdownUser && (
  <div
    className="dropdown-box bg-white shadow rounded p-2 position-absolute"
    style={{
      top: "50px",
      left: 0,
      minWidth: "200px",
      zIndex: 1000,
      position: "relative"
    }}
  >
    <div className="dropdown-item d-flex flex-column my-2 px-2" onClick={() => router.push("/user")} style={{ cursor: "pointer", minHeight: "100px" }}>
  <div className="d-flex align-items-center">
    <FaUserCircle size={16} />
    <span style={{ fontWeight: "500" }}>اطلاعات کاربری</span>
  </div>

  <span style={{ color: "#6c757d", fontSize: "1rem", fontWeight:"bold", marginTop: "6px", marginRight: "22px", userSelect: "none" }}>
    {userName || "تعریف نشده"} - {mobile || "تعریف نشده"}
  </span>
</div>


    {/* بقیه آیتم‌ها */}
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
            {/* <UserMenuMobile userName={userName} /> */}
          </div>
        </div>

        {/* Content */}
        <div className="content p-3" style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
  <h5 className="mb-4">داشبورد شما</h5>

  {/* کارت‌های آماری */}
  <div className="row g-3 mb-4">
  <InfoCard icon={<FaMoneyBillWave />} title="درآمد تست‌ها" value="۵۰۰ هزار تومان" />
  <InfoCard icon={<FaUsers />} title="درآمد از مراجعین" value="۱.۲ میلیون تومان" />
  <InfoCard icon={<FaUser />} title="تعداد مراجعین در ماه" value="۱۵ نفر" />
  <InfoCard icon={<FaGift />} title="باقی‌مانده اشتراک" value="۱۵ روز" isProgress percent={60} />
  <InfoCard icon={<FaRedo />} title="میزان بازگشت وجه" value="۲۵٪" />
  <InfoCard
  icon={<FaCalendarAlt />}
  title="تقویم کاری"
  value="مشاهده"
  isClickable
  onClick={() => setShowCalendarModal(true)}
/>
<InfoCard icon={<FaClock />} title="مجموع ساعات جلسات" value="۱۲ ساعت" />
<InfoCard icon={<FaUndoAlt />} title="میزان بازگشت مراجعه" value="..." />
<InfoCard icon={<MdEvent />} title="جلسه بعدی" value="..." />


</div>


  {/* چارت درآمد */}
  <div className="card shadow-sm rounded-4 p-3 mb-3">
    <h6 className="mb-3">نمودار درآمد ماهانه</h6>
    <Chart
      options={{
        chart: { id: "income-chart", toolbar: { show: false } },
        xaxis: { categories: ["فروردین", "اردیبهشت", "خرداد", "تیر"] },
        colors: ["#0d6efd"],
        dataLabels: { enabled: false },
      }}
      series={[{ name: "درآمد", data: [400, 700, 1000, 900] }]}
      type="area"
      height={300}
    />
  </div>
</div>
      </div>

      <Modal show={showCalendarModal} onHide={() => setShowCalendarModal(false)} centered size="lg">
  <Modal.Header closeButton>
    <Modal.Title>تقویم کاری</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    <Calendar
      onChange={setSelectedDate}
      value={selectedDate}
      locale="fa-IR"
    />
    <div className="mt-3 text-center">
      <p>تاریخ انتخاب‌شده: {selectedDate.toLocaleDateString('fa-IR')}</p>
    </div>
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowCalendarModal(false)}>
      بستن
    </Button>
  </Modal.Footer>
</Modal>

      {showLogoutModal && (
  <ConfirmModal
  show={showLogoutModal}
  onHide={() => setShowLogoutModal(false)}
  onConfirm={() => {
    setShowLogoutModal(false);
    logoutHandler();
  }}
  title="خروج از حساب"
  message="آیا مطمئن هستی که می‌خوای از حساب خارج بشی؟"
/>


)}

    </div>



  );
};

export default Dashboard;

