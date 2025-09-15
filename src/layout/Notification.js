import React, { useEffect, useState } from "react";
import { BsBell } from "react-icons/bs";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(
          "https://api.braintest.ir/v1/auth/notification/count/",
        );
        const data = await res.json();
       if (Array.isArray(data)) {
         setNotifications(data);
       } else if (data?.notifs && Array.isArray(data.notifs)) {
         setNotifications(data.notifs);
       } else {
         // اگر آرایه نیست، مقدار خالی قرار بده
         setNotifications([]);
       }
      } catch (error) {
        console.error("خطا در دریافت اعلان‌ها:", error);
      }
    };

    fetchNotifications();
  }, []);

  const hasUnread = notifications.some((n) => !n.read);

  const goToNotificationsPage = () => {
    window.location.href = "/notification";
  };

  return (
    <div className="position-relative" style={{ cursor: "pointer" }}>
      <BsBell size={22} onClick={goToNotificationsPage} />

      {hasUnread && (
        <span
          className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle"
          style={{
            animation: "pulse 1.5s infinite",
            width: "10px",
            height: "10px",
          }}
        ></span>
      )}
    </div>
  );
};

export default Notifications;
