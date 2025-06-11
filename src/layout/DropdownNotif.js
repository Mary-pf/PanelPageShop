import React from "react";

const DropdownNotif = ({ notifications }) => (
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
      <div className="dropdown-item text-muted">اعلان جدیدی نیست</div>
    )}
  </div>
);

export default DropdownNotif;
