'use client';

import dynamic from 'next/dynamic';
import React, { useState, useEffect, useRef } from 'react';
import { BsList, BsPerson, BsBoxArrowRight } from 'react-icons/bs';
import { FaUserCircle } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import Calendar from 'react-calendar';
import { Button, Modal } from 'react-bootstrap';
import axios from 'axios';
import Sidebar from '@/components/Sidebar';
import ThemeToggle from '@/layout/ThemeToggle';
import Notifications from '@/layout/Notification';
import Cart from '@/layout/Cart';
import VipStatus from '@/layout/vip/StatusVip';
import StatusKeys from '@/layout/key/statusKey';
import StatusWallet from '@/layout/wallet/StatusWallet';
import ConfirmModal from '@/components/ConfirmModal';
import { useLoading } from '@/context/LoadingContext';
import WhatsAppButton from '@/layout/Support';

import 'react-calendar/dist/Calendar.css';

const DashboardLayout = ({ children }) => {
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
         if (typeof window === "undefined") return;
      showLoader('در حال دریافت اطلاعات...');
      try {
        const token = localStorage.getItem('loginToken');
        if (!token) {
          hideLoader();
          return router.push('/');
        }

        const res = await axios.get('https://api.braintest.ir/v1/auth/', {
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
       if (typeof window === "undefined") return;
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') setDarkMode(true);
  }, []);

  useEffect(() => {
     if (typeof window === 'undefined') return;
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
    setDropdownUser(false);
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
                    <div className="dropdown-item-box" onClick={() => navigateWithLoading('/user')}>
                      <div className="d-flex align-items-center gap-1">
                        <FaUserCircle size={18} />
                        <span className="fw-semibold">اطلاعات کاربری</span>
                      </div>
                      <span className="user-details">{userName} - {mobile}</span>
                    </div>

                    <hr className="dropdown-divider" />
                    <div className="dropdown-item-box"><StatusWallet /></div>
                    {/* <hr className="dropdown-divider" />
                    <div className="dropdown-item-box"><StatusKeys /></div> */}
                    <hr className="dropdown-divider" />
                    <div className="dropdown-item-box"><VipStatus /></div>
                    <hr className="dropdown-divider" />

                    <div className="dropdown-item-box logout-item" onClick={() => setShowLogoutModal(true)}>
                      <BsBoxArrowRight size={16} />
                      <span>خروج</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* محتوای صفحه */}
          <div className="p-3">
            {children}
          </div>

          {/* مودال تقویم */}
          <Modal show={showCalendarModal} onHide={() => setShowCalendarModal(false)} centered size="lg">
            <Modal.Header closeButton><Modal.Title>تقویم کاری</Modal.Title></Modal.Header>
            <Modal.Body>
              <Calendar onChange={setSelectedDate} value={selectedDate} locale="fa-IR" />
              <div className="text-center mt-3 fw-bold text-primary">
                تاریخ انتخاب‌شده: {selectedDate.toLocaleDateString('fa-IR')}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="outline-primary" onClick={() => setShowCalendarModal(false)}>بستن</Button>
            </Modal.Footer>
          </Modal>

          {/* مودال خروج */}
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

export default DashboardLayout;
