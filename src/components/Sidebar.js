import React from "react";
import Link from "next/link";
import {
  BsGridFill,
  BsBasket,
  BsFolder2,
  BsFileEarmarkText,
  BsMap
} from "react-icons/bs";
import { FaCrown } from "react-icons/fa";
import { RiRobot3Line, RiRobot2Fill } from "react-icons/ri";
import { IoClose } from "react-icons/io5";

const Sidebar = ({ sidebarOpen, toggleSidebar }) => {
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
        <li className="d-flex align-items-center gap-2 mb-1 glass-bg">
          <BsGridFill />
          <Link href="/" className="text-decoration-none text-dark">
            داشبورد
          </Link>
        </li>
        {/* <hr className="align-start my-1" style={{ width: "20px", border: "1px solid black" }} /> */}

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg">
          <BsBasket />
          <Link href="/shop" className="text-decoration-none text-dark">
            خرید محصولات
          </Link>
        </li>
        {/* <hr className="align-start my-1" style={{ width: "20px", border: "1px solid black" }} /> */}

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg">
          <FaCrown />
          <Link href="/vip" className="text-decoration-none text-dark">
            اشتراک VIP <span className="badge bg-secondary ms-1">غیرفعال</span>
          </Link>
        </li>
        {/* <hr className="align-start my-1" style={{ width: "20px", border: "1px solid black" }} /> */}

        <div className="glass-bg p-2 mb-1">
  <ul className="list-unstyled m-0">
    <li className="d-flex align-items-center gap-2 mb-1">
      <BsFolder2 />
      <Link href="#" className="text-decoration-none text-dark">
        پرونده‌های من <span className="badge bg-primary ms-1">جدید</span>
      </Link>
    </li>
    <li className="d-flex align-items-center gap-2 mb-1">
      <BsFileEarmarkText />
      <Link href="/records" className="text-decoration-none text-dark">
        آزمون‌های من
      </Link>
    </li>
    <li className="d-flex align-items-center gap-2 mb-1">
      <BsMap />
      <Link href="/customer" className="text-decoration-none text-dark">
        نقشه‌های شناخت من
      </Link>
    </li>
  </ul>
</div>

        {/* <hr className="align-start my-1" style={{ width: "20px", border: "1px solid black" }} /> */}

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg">
          <RiRobot3Line />
          <Link href="/ai" className="text-decoration-none text-dark">
            چت هوشمند
          </Link>
        </li>
        {/* <hr className="align-start my-1" style={{ width: "20px", border: "1px solid black" }} /> */}

        <li className="d-flex align-items-center gap-2 mb-1 glass-bg">
          <RiRobot2Fill />
          <Link href="#" className="text-decoration-none text-dark" style={{ fontSize: "12px", fontWeight: "bold" }}>
            ابزارهای هوش مصنوعی <span className="badge bg-primary ms-1">جدید</span>
          </Link>
        </li>
        <hr className="w-10" />
      </ul>
    </div>
  );
};

export default Sidebar;
