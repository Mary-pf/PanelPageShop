// "use client";

// import React, { useEffect, useState } from "react";
// import { motion } from "framer-motion";
// import { Formik, Form, Field } from "formik";
// import { useRouter } from "next/navigation";
// import * as Yup from "yup";
// import axios from '@/lib/axiosInstance';
// import { Alert } from "@/utils/alerts";
// import { useLoading } from "@/context/LoadingContext";
// import { useUser } from "@/context/UserContext";
// import "./css/stylelogin.css";

// const API_BASE = "https://api.braintest.ir/v1";

// const Login = () => {
//   const router = useRouter();
//   const { showLoader, hideLoader } = useLoading();
//   const { setUser } = useUser();

//   const [step, setStep] = useState(1);
//   const [isFocused, setIsFocused] = useState(false);
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [codeError, setCodeError] = useState("");

//   // تبدیل اعداد فارسی و عربی به انگلیسی
//   const toEnglishDigits = (input) => {
//     if (!input) return input;
//     return input
//       .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
//       .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));
//   };

//   // بررسی توکن ذخیره شده در localStorage
//   useEffect(() => {
//     const token = localStorage.getItem("loginToken");
//     if (token) {
//       router.push("/dashboard");
//     }
//   }, []);

//   useEffect(() => {
//     hideLoader();
//   }, []);

//   const Step1Schema = Yup.object({
//     phone: Yup.string()
//       .required("شماره موبایل الزامی است")
//       .matches(/^09\d{9}$/, "شماره موبایل باید با 09 شروع شود و 11 رقم باشد"),
//   });

//   const handleSendCode = async (values, actions) => {
//     try {
//       showLoader("در حال ارسال کد...");
//       const englishPhone = toEnglishDigits(values.phone);

//       const res = await axios.get(`${API_BASE}/auth/`, {
//         params: { mobile: englishPhone },         
//         timeout:100000
//       });

//       if (res.status === 200) {
//         setPhoneNumber(englishPhone);
//         setStep(2);
//       } else {
//         Alert("خطا", res.data.message || "ارسال کد با خطا مواجه شد", "error");
//       }
//     } catch (err) {
//       Alert("خطا", err?.response?.data?.message || "خطا در ارسال کد", "error");
//     } finally {
//       hideLoader();
//       actions.setSubmitting(false);
//     }
//   };


//   const handleVerifyCode = async (values, actions) => {
//     const englishCode = toEnglishDigits(values.code);

//     if (!englishCode || englishCode.length < 5) {
//       setCodeError("کد تأیید باید ۵ رقم باشد");
//       actions.setSubmitting(false);
//       return;
//     }

//     setCodeError("");

//     try {
//       showLoader("در حال بررسی کد...");
//       const res = await axios.post(`${API_BASE}/auth/`, {
//         mobile: phoneNumber,
//         verification_code: englishCode,
//       });

//       if (res.status === 200) {
//         const userData = res.data;
//         localStorage.setItem("loginToken", userData.token);

//         setUser({
//           id: userData.id,
//           mobile: userData.mobile,
//           aliases: userData.aliases,
//           new_user: userData.new_user,
//           token: userData.token,
//         });

//         const hasCompletedProfile = userData.new_user;
//         router.push(hasCompletedProfile ? "/complete-profile" : "/dashboard");
//       } else {
//         Alert("خطا", res.data.message || "کد نادرست", "error");
//       }
//     } catch (err) {
//       Alert("خطا", err?.response?.data?.message || "خطا در تأیید کد", "error");
//     } finally {
//       hideLoader();
//       actions.setSubmitting(false);
//     }
//   };

//   return (
//     <div className="limiter">
//       <div className="container-login100">
//         <div className="wrap-login100">
//           <div className="login100-form validate-form d-flex flex-column align-items-center justify-content-center">
//             <h2 className="txt-4 mb-4">ورود / ثبت‌نام</h2>

//             <Formik
//               initialValues={{ phone: "", code: "" }}
//               validationSchema={step === 1 ? Step1Schema : null}
//               onSubmit={(values, actions) => {
//                 if (step === 1) {
//                   handleSendCode(values, actions);
//                 } else {
//                   handleVerifyCode(values, actions);
//                 }
//               }}
//             >
//               {({ isSubmitting, values, handleChange, handleBlur }) => (
//                 <Form>
//                   <div className="cube-wrapper position-relative mb-3">
//                     <motion.div
//                       className={`cube3d ${isFocused ? "focused" : ""}`}
//                       style={{ transformStyle: "preserve-3d" }}
//                       animate={{ rotateX: step === 2 ? 180 : 0 }}
//                       transition={{ duration: 0.8, ease: "easeInOut" }}
//                     >
//                       {/* شماره موبایل */}
//                       <div className="face front">
//                         <div className={`position-relative ${codeError ? "validate-input" : ""}`}>
//                           <Field
//                             name="phone"
//                             className="form-control rounded-1"
//                             placeholder="شماره موبایل"
//                             onFocus={() => {
//                               setIsFocused(true);
//                               setCodeError("");
//                             }}
//                             onBlur={(e) => {
//                               handleBlur(e);
//                               const val = e.target.value.trim();
//                               if (val.length < 11) {
//                                 setCodeError("شماره موبایل الزامیست!");
//                               } else {
//                                 setCodeError("");
//                               }
//                             }}
//                             onChange={(e) => {
//                               const english = toEnglishDigits(e.target.value);
//                               e.target.value = english;
//                               handleChange(e);
//                             }}
//                           />
//                           {codeError && (
//                             <>
//                               <span className="btn-show-pass">
//                                 <i className="fa fa-exclamation-circle" aria-hidden="true" />
//                               </span>
//                               <span className="validate-message">{codeError}</span>
//                             </>
//                           )}
//                         </div>
//                       </div>

//                       {/* کد تأیید */}
//                       <div className="face back">
//                         <div className={`position-relative ${codeError ? "validate-input" : ""}`}>
//                           <Field
//                             name="code"
//                             className="form-control rounded-1"
//                             placeholder="کد تأیید"
//                             onFocus={() => {
//                               setIsFocused(true);
//                               setCodeError("");
//                             }}
//                             onBlur={(e) => {
//                               handleBlur(e);
//                               const val = e.target.value.trim();
//                               if (val.length < 5) {
//                                 setCodeError("کد تأیید باید حداقل ۵ رقم باشد");
//                               } else {
//                                 setCodeError("");
//                               }
//                             }}
//                             onChange={(e) => {
//                               const english = toEnglishDigits(e.target.value);
//                               e.target.value = english;
//                               handleChange(e);
//                             }}
//                           />
//                           {codeError && (
//                             <>
//                               <span className="btn-show-pass">
//                                 <i className="fa fa-exclamation-circle" aria-hidden="true" />
//                               </span>
//                               <span className="validate-message">{codeError}</span>
//                             </>
//                           )}
//                         </div>
//                       </div>
//                     </motion.div>
//                   </div>

//                   <button className="login100-form-btn" type="submit" disabled={isSubmitting}>
//                     {step === 1 ? "ارسال کد" : "تأیید کد"}
//                   </button>
//                 </Form>
//               )}
//             </Formik>
//           </div>

//           <div
//             className="login100-pic js-tilt"
//             data-tilt
//             style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
//           >
//             <img
//               loading="lazy"
//               src="/images/logo (2).png"
//               alt="BrainTest Logo"
//               style={{ width: "70%" }}
//             />
//             <p style={{ marginTop: "10px", fontWeight: "bold", color: "#333" }}>BrainTest</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;


'use client';

import dynamic from 'next/dynamic';
import React, { useState, useEffect, useRef } from 'react';
import { BsList, BsPerson, BsBoxArrowRight } from 'react-icons/bs';
import { FaUserCircle } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from '@/lib/axiosInstance';
import Calendar from 'react-calendar';
import { Button, Modal } from 'react-bootstrap';

import Sidebar from '@/components/Sidebar';
import ThemeToggle from '@/layout/ThemeToggle';
import Notifications from '@/layout/Notification';
import Cart from '@/layout/Cart';
import VipStatus from '@/layout/vip/StatusVip';
import StatusKeys from '@/layout/key/statusKey';
import StatusWallet from '@/layout/wallet/StatusWallet';
import ConfirmModal from '@/components/ConfirmModal';
import { useLoading } from '@/context/LoadingContext';

import 'react-calendar/dist/Calendar.css';
import WhatsAppButton from '@/layout/Support';


const DashboardContent = dynamic(() => import('@/app/dashboard/DashboardContent'), { ssr: false });

const Dashboard = () => {
  const [userName, setUserName] = useState('');
  const [mobile, setMobile] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownUser, setDropdownUser] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [darkMode, setDarkMode] = useState(false);

  const router = useRouter();
  const userRef = useRef(null);
  const { showLoader, hideLoader } = useLoading();

  useEffect(() => {
    const fetchUserData = async () => {
      showLoader('در حال دریافت اطلاعات...');
      try {
        const token = localStorage.getItem('loginToken');
        if (!token) {
          hideLoader();
          return router.push('/');
        }

        const res = await axios.get('https://api.braintest.ir/v1/auth', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data;
        setUserName(data.name || '');
        setMobile(data.mobile || '');
      } catch (error) {
        console.error('خطا در دریافت اطلاعات کاربر:', error);
      } finally {
        hideLoader();
      }
    };

    fetchUserData();
  }, [router]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') setDarkMode(true);
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userRef.current && !userRef.current.contains(event.target)) {
        setDropdownUser(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleDropdownUser = () => setDropdownUser(!dropdownUser);

  const logoutHandler = async () => {
    const token = localStorage.getItem('loginToken');
    if (!token) return router.push('/');
    try {
      await axios.delete('https://api.braintest.ir/v1/auth/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.clear();
      router.push('/');
    } catch (error) {
      console.error('خطا هنگام خروج:', error);
      localStorage.clear();
      router.push('/');
    }
  };

  const navigateWithLoading = (path, message = "در حال بارگذاری...") => {
  showLoader(message);
  router.push(path);
  setDropdownUser(false); // بستن منو بعد از کلیک
};


  return (
    <>

    <div className={`dashboard-container ${sidebarOpen ? 'sidebar-open' : ''}`} dir="rtl">
      <Sidebar sidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      {sidebarOpen && <div className="overlay" onClick={toggleSidebar}></div>}

      <div className="main-content">
        <div className="navbar d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
          <BsList size={24} className="menu-icon" onClick={toggleSidebar} />
          <div className="navbar-icons d-flex align-items-center gap-3 position-relative">
            <ThemeToggle darkMode={darkMode} toggleTheme={() => setDarkMode(!darkMode)} />
            <Notifications />
            <Cart />
            <div
              className="user-icon position-relative d-flex align-items-center gap-2"
              style={{ cursor: 'pointer' }}
              onClick={toggleDropdownUser}
              ref={userRef}
            >
              <BsPerson size={20} />
             {dropdownUser && (
               <div
               className={`dropdown-box custom-dropdown ${darkMode ? 'dark' : 'light'} position-absolute`}
               style={{ top: '50px', left: 0, zIndex: 1000 }}
               >
    <div
      className="dropdown-item-box"
      onClick={() => navigateWithLoading('/user', 'در حال ورود به اطلاعات کاربری')}
    >
      <div className="d-flex align-items-center gap-1">
        <FaUserCircle size={18} />
        <span className="fw-semibold">اطلاعات کاربری</span>
      </div>
      <span className="user-details">
        {userName || 'تعریف نشده'} - {mobile || 'تعریف نشده'}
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

        <DashboardContent
          darkMode={darkMode}
          showCalendarModal={showCalendarModal}
          setShowCalendarModal={setShowCalendarModal}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
        />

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
          <Modal.Body style={{ backgroundColor: '#1e293b' }}>
            <Calendar
              onChange={setSelectedDate}
              value={selectedDate}
              locale="fa-IR"
              className="rounded-4 shadow-lg"
            />
            <div className="mt-4 text-center" style={{ fontWeight: '700', color: '#60a5fa', fontSize: '1.3rem' }}>
              تاریخ انتخاب‌شده: {selectedDate.toLocaleDateString('fa-IR')}
            </div>
          </Modal.Body>
          <Modal.Footer style={{ borderTop: '1px solid #2563eb' }}>
            <Button variant="outline-primary" onClick={() => setShowCalendarModal(false)} style={{ fontWeight: '600' }}>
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
            showLoader("در حال خروج...");
          }}
          title="خروج از حساب"
          message="آیا مطمئن هستی که می‌خوای از حساب خارج بشی؟"
          />
        )}
      </div>
    </div>
        <WhatsAppButton />
        </>
  );
};

export default Dashboard;
