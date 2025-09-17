"use client";
import React, { useEffect, useState } from "react";
import { BsBell } from "react-icons/bs";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;


const Notifications = () => {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("loginToken");

        const res = await fetch(
          `${API_BASE}/auth/notification/count/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        const data = await res.json();
        if (typeof data.unread === "number") {
          setUnreadCount(data.unread);
        } else {
          setUnreadCount(0);
        }
      } catch (error) {
        console.error("خطا در دریافت اعلان‌ها:", error);
        setUnreadCount(0);
      }
    };

    fetchNotifications();
  }, []);

  const goToNotificationsPage = () => {
    window.location.href = "/notification";
  };

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <BsBell
        size={22}
        onClick={goToNotificationsPage}
        style={{ cursor: "pointer" }}
      />

      {unreadCount > 0 && <span className="notif-dot"></span>}

      <style jsx>{`
        .notif-dot {
          --pulse-color: 222, 84, 72; /* قرمز مایل به نارنجی */

          position: absolute;
          top: 10px;
          right: -2px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: rgb(var(--pulse-color));
          border: 2px solid white;
          box-shadow: 0 0 0 0 rgba(var(--pulse-color), 1);
          transform: scale(1);
          animation: pulse 1s infinite;
        }

        @keyframes pulse {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(var(--pulse-color), 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 15px rgba(var(--pulse-color), 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(var(--pulse-color), 0);
          }
        }
      `}</style>
    </div>
  );
};

export default Notifications;
