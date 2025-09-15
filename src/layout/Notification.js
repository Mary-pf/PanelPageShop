import React, { useEffect, useState } from "react";
import { BsBell } from "react-icons/bs";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(
          "https://api.braintest.ir/v1/auth/notification/count/"
        );
        const data = await res.json();
        // مطمئن شو که notifications آرایه است
        if (Array.isArray(data)) {
          setNotifications(data);
        } else if (data?.notifs && Array.isArray(data.notifs)) {
          setNotifications(data.notifs);
        } else {
          setNotifications([]);
        }
      } catch (error) {
        console.error("خطا در دریافت اعلان‌ها:", error);
        setNotifications([]);
      }
    };

    fetchNotifications();
  }, []);

  const unreadCount = Array.isArray(notifications)
    ? notifications.filter((n) => !n.read).length
    : 0;

  const goToNotificationsPage = () => {
    window.location.href = "/notification";
  };

  return (
    <div style={{ position: "relative", cursor: "pointer", display: "inline-block" }}>
      <BsBell size={22} onClick={goToNotificationsPage} />

      {unreadCount > 0 && (
        <span
          style={{
            position: "absolute",
            top: "-3px",
            right: "-3px",
            width: "10px",
            height: "10px",
            backgroundColor: "#ff4d4f", // رنگ دایره نوتیف
            borderRadius: "50%",
            border: "1px solid white",
            animation: "pulse 1.5s infinite",
          }}
        ></span>
      )}

      {/* انیمیشن pulse */}
      <style jsx>{`
        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.3);
            opacity: 0.7;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default Notifications;
