"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export default function Notification() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        if (!token) {
          console.warn("هیچ توکنی یافت نشد. لطفاً ابتدا وارد شوید.");
          return;
        }

        const res = await axios.get(
          "https://api.braintest.ir/v1/auth/notification/",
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

  const markAsRead = async (index) => {
    const updated = [...notifications];
    const notif = updated[index];
    if (!notif.seen) {
      notif.seen = true;
      setNotifications(updated);

      try {
        const token = localStorage.getItem("loginToken");
        if (!token) return;

        await axios.get(
          `https://api.braintest.ir/v1/auth/notification/click/${notif.id}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } catch (err) {
        console.error("خطا در ثبت کلیک نوتیف:", err);
      }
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
          background: var(--clr-page-bg) var(--img-bg) no-repeat 0% 0% / 100vw
            30rem;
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
          justify-content: space-between;
          align-items: center;
          padding: 1.9rem 2rem;
          gap: 2rem;
          border-radius: 0.5rem;
          transition: background 0.3s;
        }

        .card.unread {
          background-color: hsl(235, 30%, 25%);
          color: #fff;
          cursor: pointer;
        }
        .card.read {
          background-color: var(--clr-card-bg);
          color: #fff;
          cursor: pointer;
        }

        .item {
          flex: 1;
          color: #fff;
        } /* متن سفید برای همه */
        .item:hover {
          color: var(--clr-blue);
        }

        header.card {
          background: transparent;
          padding: 0;
          align-items: flex-start;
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
      `}</style>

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
            filteredNotifications.map((n, index) => (
              <li
                key={index}
                className={`card ${n.seen ? "read" : "unread"}`}
                onClick={() => markAsRead(index)}
              >
                <p className="item">{n.title || "بدون متن"}</p>
              </li>
            ))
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
        <p className="text-light">
          برای مشاهده جزئیات بیشتر می‌توانید روی اعلان‌ها کلیک کنید
        </p>
      </footer>
    </div>
  );
}
