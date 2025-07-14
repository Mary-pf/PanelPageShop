import React from "react";
import Link from "next/link";
import {
  BsGridFill,
  BsBasket,
  BsFolder2,
  BsFileEarmarkText,
  BsMap,
  BsPerson
} from "react-icons/bs";
import { FaCrown } from "react-icons/fa";
import { RiRobot3Line, RiRobot2Fill } from "react-icons/ri";
import { IoClose } from "react-icons/io5";
import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";
import { useUser } from '@/context/UserContext';



const Sidebar = ({ sidebarOpen, toggleSidebar }) => {
    const router = useRouter();
  const { showLoader } = useLoading();

  const { user } = useUser();
const isAdmin = user?.aliases?.some(alias => alias.id === user.id);



  const handleNavigate = (path) => {
    showLoader("در حال بارگذاری...");
    router.push(path);
  };
  return (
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
        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/")}>
          <BsGridFill />
          <span className="text-dark" role="button">داشبورد</span>
        </li>

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/shop")}>
          <BsBasket />
          <span className="text-dark" role="button">خرید محصولات</span>
        </li>

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/vip")}>
          <FaCrown />
          <span className="text-dark" role="button">
            اشتراک VIP <span className="badge bg-secondary ms-1">غیرفعال</span>
          </span>
        </li>

        <div className="glass-bg p-2 mb-1">
          <ul className="list-unstyled m-0">
            <li className="d-flex align-items-center gap-2 mb-1" onClick={() => handleNavigate("/files")}>
              <BsFolder2 />
              <span className="text-dark" role="button">
                پرونده‌های من <span className="badge bg-primary ms-1">جدید</span>
              </span>
            </li>

            <li className="d-flex align-items-center gap-2 mb-1" onClick={() => handleNavigate("/records")}>
              <BsFileEarmarkText />
              <span className="text-dark" role="button">آزمون‌های من</span>
            </li>

            <li className="d-flex align-items-center gap-2 mb-1" onClick={() => handleNavigate("/customer")}>
              <BsMap />
              <span className="text-dark" role="button">نقشه‌های شناخت من</span>
            </li>

          
  <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/aliases")}>
    <BsPerson />
    <span className="text-dark" role="button">همکاران من</span>
  </li>


          </ul>
        </div>

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/ai")}>
          <RiRobot3Line />
          <span className="text-dark" role="button">چت هوشمند</span>
        </li>

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg" onClick={() => handleNavigate("/tools")}>
          <RiRobot2Fill />
          <span
            className="text-dark"
            role="button"
            style={{ fontSize: "12px", fontWeight: "bold" }}
          >
            ابزارهای هوش مصنوعی <span className="badge bg-primary ms-1">جدید</span>
          </span>
        </li>

        <hr className="w-10" />
      </ul>
    </div>
  );
};

export default Sidebar;
