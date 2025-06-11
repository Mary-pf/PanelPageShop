import React from "react";
import { FaUserCircle } from "react-icons/fa";
import { BsWallet2, BsKey, BsStars, BsBoxArrowRight } from "react-icons/bs";

const DropdownUser = () => (
  <div
    className="dropdown-box bg-white shadow rounded p-2 position-absolute"
    style={{
      top: "50px",
      left: 0,
      minWidth: "200px",
      zIndex: 1000,
    }}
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
);

export default DropdownUser;
