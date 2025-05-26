import React, { useState, useEffect, useRef } from 'react';
import {
  BsGridFill,
  BsFileEarmarkText,
  BsMap,
  BsBasket,
  BsRobot,
  BsFolder2,
  BsPerson,
  BsBell,
  BsCart,
  BsList,
  BsWallet2,
  BsKey,
  BsStars,
  BsBoxArrowRight,
} from "react-icons/bs";

import { RiRobot3Line, RiRobot2Fill } from "react-icons/ri";

import { FaCrown } from "react-icons/fa";
import { FaUserCircle } from 'react-icons/fa';
import { PiSunLight, PiMoonStarsFill } from 'react-icons/pi';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownUser, setDropdownUser] = useState(false);
  const [dropdownNotif, setDropdownNotif] = useState(false);
  const [dropdownCart, setDropdownCart] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();


  const userRef = useRef(null);
  const notifRef = useRef(null);
  const cartRef = useRef(null);

  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (product) => {
    setCartItems(prevItems => {
      const existing = prevItems.find(item => item.id === product.id);
      if (existing) {
        return prevItems.map(item => item.id === product.id ? {...item, quentity: item.quentity + 1} : item);
      } else { return [...prevItems, {...product, quentity: 1}]}
    })
  }

//   useEffect(() => {
//     // اضافه کردن یک نوتیف نمونه برای تست
//     setNotifications([{ message: "این یک اعلان تستی است" }]);
//   }, []);

  useEffect(() => {
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("http://localhost:3000/notifications", {
          headers: {
            Authorization: `Bearer YOUR_TOKEN_HERE`
          }
        });
        const data = await res.json();
        setNotifications(data);
      } catch (error) {
        console.error("خطا در گرفتن اعلان‌ها:", error);
      }
    };

    fetchNotifications();
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleDropdownUser = () => {
    setDropdownUser(!dropdownUser);
    setDropdownNotif(false);
    setDropdownCart(false);
  };
  const toggleDropdownNotif = () => {
    setDropdownNotif(!dropdownNotif);
    setDropdownUser(false);
    setDropdownCart(false);
  };
  const toggleDropdownCart = () => {
    setDropdownCart(!dropdownCart);
    setDropdownUser(false);
    setDropdownNotif(false);
  };
  const toggleTheme = () => setDarkMode(!darkMode);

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
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') setDarkMode(true);
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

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
            <img
              src="/images/logo (2).png"
              className="logo-pic"
              alt="BrainTest Logo"
            />
            <h6 className="m-0 logo">BrainTest</h6>
          </div>
          <button
            onClick={toggleSidebar}
            className="btn-close"
            aria-label="بستن"
          ></button>
        </div>
        <ul className="nav-links list-unstyled px-3 mt-3">
          <li className="d-flex align-items-center gap-2 mb-3">
            <BsGridFill />
            <Link to="#" className="text-decoration-none text-dark">
              داشبورد
            </Link>
          </li>
          <li className="d-flex align-items-center gap-2 mb-3">
            <BsFileEarmarkText />
            <Link to="#" className="text-decoration-none text-dark">
              آزمون‌های من
            </Link>
          </li>
          <li className="d-flex align-items-center gap-2 mb-3">
            <BsMap />
            <Link to="#" className="text-decoration-none text-dark">
              نقشه‌های شناخت من
            </Link>
          </li>
          <li className="d-flex align-items-center gap-2 mb-3">
            <BsFolder2 />
            <Link to="#" className="text-decoration-none text-dark">
              پرونده‌های من <span className="badge bg-primary ms-1">جدید</span>
            </Link>
          </li>
          <li className="d-flex align-items-center gap-2 mb-3">
            <RiRobot3Line />
            <Link to="/ai" className="text-decoration-none text-dark">
              چت هوشمند
            </Link>
          </li>
          <li className="d-flex align-items-center gap-2 mb-3">
            <RiRobot2Fill />
            <Link
              to="#"
              className="text-decoration-none text-dark"
              style={{ fontSize: "12px", fontWeight: "bold" }}
            >
              ابزارهای هوش مصنوعی
              <span className="badge bg-primary ms-1">جدید</span>
            </Link>
          </li>

          <li className="d-flex align-items-center gap-2 mb-3">
            <BsBasket />
            <Link to="/shop" className="text-decoration-none text-dark">
              خرید محصولات
            </Link>
          </li>
          <li className="d-flex align-items-center gap-2 mb-3">
            <FaCrown />
            <Link to="/vip" className="text-decoration-none text-dark">
              اشتراک VIP
              <span className="badge bg-Secondary ms-1">غیرفعال</span>
            </Link>
          </li>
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
            <div
              className="theme-toggle"
              style={{ cursor: "pointer" }}
              onClick={toggleTheme}
            >
              {darkMode ? (
                <PiSunLight size={20} />
              ) : (
                <PiMoonStarsFill size={20} />
              )}
            </div>

            {/* Notification */}
            <div
              className="notif-icon position-relative"
              style={{ cursor: "pointer" }}
              onClick={toggleDropdownNotif}
              ref={notifRef}
            >
              <BsBell size={20} />
              {totalQuantity > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {totalQuantity}
                </span>
              )}
              {notifications.length > 0 && (
                <span className="notif-badge">{notifications.length}</span>
              )}

              {dropdownNotif && (
                <div
                  className="dropdown-box bg-white shadow rounded p-2 position-absolute"
                  style={{
                    top: "50px",
                    left: 0,
                    minWidth: "200px",
                    zIndex: 1000,
                  }}
                >
                  {notifications.length > 0 ? (
                    notifications.map((notif, index) => (
                      <div key={index} className="dropdown-item">
                        {notif.message}
                      </div>
                    ))
                  ) : (
                    <div className="dropdown-item text-muted">
                      اعلان جدیدی نیست
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cart */}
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
                  style={{
                    top: "50px",
                    left: 0,
                    minWidth: "220px",
                    zIndex: 1000,
                  }}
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

            {/* User */}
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
                  style={{
                    top: "50px",
                    left: 0,
                    minWidth: "200px",
                    zIndex: 1000,
                  }}
                >
                  <div
                    className="dropdown-item d-flex align-items-center gap-2 py-1 px-2"
                    onClick={() => navigate("/user")}
                    style={{ cursor: "pointer" }}
                  >
                    <FaUserCircle size={16} />
                    <span>اطلاعات کاربری</span>
                  </div>
                  <hr className="my-1" />
                  <div
                    className="dropdown-item d-flex align-items-center gap-2 py-1 px-2"
                    onClick={() => navigate("/wallet")}
                    style={{ cursor: "pointer" }}
                  >
                    <BsWallet2 size={16} />
                    <span>کیف پول</span>
                  </div>
                  <hr className="my-1" />
                  <div
                    className="dropdown-item d-flex align-items-center gap-2 py-1 px-2"
                    onClick={() => navigate("/key")}
                    style={{ cursor: "pointer" }}
                  >
                    <BsKey size={16} />
                    <span>کلید</span>
                  </div>
                  <hr className="my-1" />
                  <div
                    className="dropdown-item d-flex align-items-center gap-2 py-1 px-2"
                    onClick={() => navigate("/vip")}
                    style={{ cursor: "pointer" }}
                  >
                    <BsStars size={16} />
                    <span>اشتراک VIP</span>
                  </div>
                  <hr className="my-1" />
                  <div
                    className="dropdown-item d-flex align-items-center gap-2 py-1 px-2 text-danger"
                    onClick={() => {
                      // فرضا تابع خروج از سیستم رو اینجا صدا می‌زنی
                      // logout();
                      navigate("/logout");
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
