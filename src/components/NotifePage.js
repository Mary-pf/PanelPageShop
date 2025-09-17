"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { AiFillHome } from "react-icons/ai";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;


const iconPathMap = (icon) => `/images/${icon}.png`;
const defaultIconPath = "/images/info.png";

export default function Notification() {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        if (!token) {
          console.warn("هیچ توکنی یافت نشد. لطفاً ابتدا وارد شوید.");
          return;
        }

        const res = await axios.get(
          `${API_BASE}/auth/notification/`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const data = Array.isArray(res.data?.notifs) ? res.data.notifs : [];
        setNotifications(data);
      } catch (err) {
        console.error("خطا در دریافت نوتیفیکیشن‌ها:", err);
        setNotifications([]);
      }
    };

    fetchNotifications();
  }, []);

  const handleNotificationClick = async (notif) => {
    try {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        console.warn("هیچ توکنی یافت نشد. لطفاً ابتدا وارد شوید.");
        return;
      }

      const res = await axios.get(
        `${API_BASE}/auth/notification/click/?id=${notif.id}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updated = notifications.map((n) =>
        n.id === notif.id ? { ...n, seen: true } : n,
      );
      setNotifications(updated);

      const destinationUrl = res.data?.url;
      if (destinationUrl) {
        // Navigate to the URL provided by the backend
        router.push(destinationUrl);
      } else {
        console.warn(
          "URL در پاسخ سرور یافت نشد. به صفحه پیش‌فرض هدایت می‌شود.",
        );
        // Optional: Handle the case where the server does not provide a URL
        // router.push('/dashboard');
      }
    } catch (err) {
      console.error("خطا در ثبت کلیک نوتیف یا دریافت URL:", err);
      // Optional: Handle the error gracefully, maybe show a toast message
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === "unread") return !notif.seen;
    if (filter === "read") return notif.seen;
    return true;
  });

  return (
    <div>
      <style jsx global>{`
        :root {
          --ff-sans: "Josefin Sans", sans-serif;
          --base-font: 1.6rem;
          --fw-normal: 400;
          --fw-bold: 700;
          --img-bg: url("/assets/images/bg-desktop-dark.jpg");
          --clr-primary: hsl(0, 0%, 98%);
          --clr-white: hsl(0, 0%, 100%);
          --clr-page-bg: hsl(235, 21%, 11%);
          --clr-card-bg: hsl(235, 24%, 19%);
          --clr-blue: hsl(220, 98%, 61%);
          --clr-gb-2: hsl(234, 39%, 75%);
        }

        body.light {
          --img-bg: url("/assets/images/bg-desktop-light.jpg");
          --clr-primary: hsl(243, 12%, 30%);
          --clr-page-bg: hsl(0, 0%, 98%);
          --clr-card-bg: hsl(0, 0%, 100%);
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          direction: rtl;
          font-family: "Markazi Text", serif;
        }
        html {
          font-size: 62.5%;
          position: relative;
        }
        html,
        body {
          min-height: 100%;
        }
        body {
          font: var(--fw-normal) var(--base-font) var(--ff-sans);
          background: linear-gradient(90deg, #2c3e50 0%, #425a72 48%, #84a98c);
          padding-top: 8rem;
          width: min(85%, 54rem);
          margin: auto;
        }

        ul {
          list-style: none;
        }
        input,
        button {
          font: inherit;
          border: 0;
          background: transparent;
        }
        button {
          display: flex;
          user-select: none;
        }
        input:focus,
        button:focus {
          outline: 0;
        }
        label {
          display: none;
        }

        .card {
          display: flex;
          justify-content: flex-start; // Align items to the start
          align-items: center;
          // padding: 1.9rem 2rem;
          gap: 2rem;
          border-radius: 1.2rem;
          transition: background 0.3s;
          flex-direction: row;
          margin-block: 1.5rem;
        }

        .card.unread {
          background-color: #dde9c9;
          color: #fff;
          cursor: pointer;
        }
        .card.read {
          background-color: white;
          color: #333 !important;
          cursor: pointer;
        }

        .item {
          flex: 1;
          color: #333;
          margin-block: 2.2rem;
        }
        .item:hover {
          color: var(--clr-blue);
        }

        header.card {
          background: transparent;
          padding: 0;
          // align-items: flex-start;
          border: none;
        }
        header.card h1 {
          color: var(--clr-white);
          font-weight: 700;
          font-size: calc(var(--base-font) * 2);
        }

        .filter-row {
          display: flex;
          margin: 1.5rem 0;
          justify-content: center;
          align-items: center;
        }
        .filter-row button {
          flex: 1;
          padding: 0.5rem 0;
          border: none;
          background: transparent;
          font-weight: var(--fw-bold);
          cursor: pointer;
          color: #fff;
          display: flex;
          justify-content: center;
          align-items: center;
          transition: color 0.3s;
        }
        .filter-row button.on {
          color: var(--clr-blue);
        }
        .filter-row button:not(:first-child) {
          border-right: 1px solid #fff;
        }

        footer {
          margin: 4rem 0;
          text-align: center;
          color: var(--clr-gb-2);
        }

        .icon-box {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 45px;
          height: 45px;
          margin-block: 0;
          margin-inline: 2rem;
        }
        .notification-icon {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
      `}</style>
      <button
        onClick={() => router.push("/")}
        style={{
          position: "fixed",
          top: 30,
          right: 30,
          width: 55,
          height: 55,
          borderRadius: "50%",
          border: "2px solid #666",
          backgroundColor: "#2c3e50",
          color: "white",
          zIndex: 1050,
        }}
      >
        <AiFillHome
          size={24}
          style={{ marginRight: "13px", marginTop: "13px" }}
        />
      </button>
      <header className="card">
        <h1 className="mb-5">اعلان‌ها</h1>
      </header>

      <main>
        <ul className="todos">
          {filteredNotifications.length === 0 ? (
            <li className="card read">
              <p className="item">نوتیفی در این دسته نیست</p>
            </li>
          ) : (
            filteredNotifications.map((n) => {
              const iconPath = iconPathMap(n.icon) //|| defaultIconPath;
              return (
                <li
                  key={n.id}
                  className={`card ${n.seen ? "read" : "unread"}`}
                  onClick={() => handleNotificationClick(n)}
                >
                  <div className="icon-box">
                    <img
                      src={iconPath}
                      alt={n.icon}
                      className="notification-icon"
                    />
                  </div>
                  <p className="item">{n.title || "بدون متن"}</p>
                </li>
              );
            })
          )}
        </ul>
      </main>

      <footer className="pt-5">
        <div className="filter-row">
          <button
            className={filter === "all" ? "on" : ""}
            onClick={() => setFilter("all")}
          >
            همه
          </button>
          <button
            className={filter === "unread" ? "on" : ""}
            onClick={() => setFilter("unread")}
          >
            خوانده نشده
          </button>
          <button
            className={filter === "read" ? "on" : ""}
            onClick={() => setFilter("read")}
          >
            خوانده شده
          </button>
        </div>
        <hr />
        <p className="text-light">
          برای مشاهده جزئیات بیشتر می‌توانید روی اعلان‌ها کلیک کنید
        </p>
      </footer>
    </div>
  );
}
