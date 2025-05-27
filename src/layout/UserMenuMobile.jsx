// components/UserMenuMobile.jsx
import React, { useState, useRef, useEffect } from "react";
import { BsPerson } from "react-icons/bs";
import { FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Notifications from "../layout/Notification";
import Cart from "../layout/Cart";
import VipStatus from "../layout/vip/StatusVip";
import StatusKeys from "../layout/key/statusKey";
import StatusWallet from "../layout/wallet/StatusWallet";

const UserMenuMobile = ({ userName }) => {
  const [dropdownUser, setDropdownUser] = useState(false);
  const userRef = useRef(null);
  const navigate = useNavigate();

  const toggleDropdownUser = () => {
    setDropdownUser(!dropdownUser);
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
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      className="user-icon position-relative d-flex align-items-center gap-2"
      style={{ cursor: "pointer" }}
      onClick={toggleDropdownUser}
      ref={userRef}
    >
      <BsPerson size={20} />
      {userName && (
        <span className="user-name-text d-none d-md-inline">
          {getShortName(userName)}
        </span>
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
          {/* برای حالت موبایل فقط نوتیف و سبد */}
          <div className="d-md-none">
            <Notifications />
            <Cart />
            <hr className="my-2" />
          </div>

          <div
            className="dropdown-item d-flex align-items-center gap-2 py-1 px-2"
            onClick={() => navigate("/user")}
          >
            <FaUserCircle size={16} />
            <span>اطلاعات کاربری</span>
          </div>
          <hr className="my-1" />
          <StatusWallet />
          <hr className="my-1" />
          <StatusKeys />
          <hr className="my-1" />
          <VipStatus />
        </div>
      )}
    </div>
  );
};

export default UserMenuMobile;
