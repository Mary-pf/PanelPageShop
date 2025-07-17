"use client";
import Head from "next/head";
import "./roadmap.css";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";

const items = [
  {
    id: 1,
    color: "#fcb045",
    icon: "fas fa-address-book",
    title: "شروع راه",
    description: "آماده یه سفر مهیج با Braintest هستی؟ پس بزن بریم!",
  },
  {
    id: 2,
    color: "#64c963",
    icon: "fas fa-phone",
    title: "گام اول",
    description: `آماده شو برای یه گام جذاب دیگه!
زمان تقریبی: 20 دقیقه`,
    link: "https://example.com/start",
  },
  {
    id: 3,
    color: "#3cc2e6",
    icon: "fas fa-file-alt",
    title: "وقتشه استراحت کنی",
    description: `بیا یه بازی باحال کنیم تا ذهنت خنک بشه.
کافیه صدایی که می‌شنوی رو تکرار کنی.
اگر درست انجام بدی، شلیک موفق داری، وگرنه می‌میری!
یه کم بازی کن و برگرد پیش من تا ادامه بدیم.
اگر هم آماده‌ای، می‌تونی مستقیماً از این مرحله رد بشی!`,
    link: "https://play.js13kgames.com/space-war/",
  },
  {
    id: 4,
    color: "#f97b57",
    icon: "fas fa-home",
    title: "گام دوم",
    description: `آماده شو برای یه گام جذاب دیگه!
زمان تقریبی: 5 دقیقه`,
    link: "https://example.com/start",
  },
  {
    id: 5,
    color: "#8757f9ff",
    icon: "fas fa-home",
    title: "وقتشه استراحت کنی",
    description: `بیا یه بازی باحال کنیم تا ذهنت خنک بشه.
کافیه صدایی که می‌شنوی رو تکرار کنی.
اگر درست انجام بدی، شلیک موفق داری، وگرنه می‌میری!
یه کم بازی کن و برگرد پیش من تا ادامه بدیم.
اگر هم آماده‌ای، می‌تونی مستقیماً از این مرحله رد بشی!`,
    link: "https://play.js13kgames.com/space-war/",
  },
  {
    id: 6,
    color: "#8e44ad",
    icon: "fas fa-globe",
    title: "گام سوم",
    description: `آماده شو برای یه گام جذاب دیگه!
زمان تقریبی: 30 دقیقه`,
    link: "https://example.com/start",
  },
  {
    id: 8,
    color: "#d68b13ff",
    icon: "fas fa-globe",
    title: "یکم از خودت بگو",
    description: "جنسیت آزمون‌دهنده را انتخاب کنید",
    buttonType: "gender",
    link: "https://example.com/start",
  },
  {
    id: 7,
    color: "#ad4455ff",
    icon: "fas fa-globe",
    title: "یکم از خودت بگو",
    description: "جنسیت آزمون‌دهنده را انتخاب کنید",
    link: "https://example.com/start",
  },
];

const hexToRgba = (hex, alpha = 0.8) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default function InfographicPage() {
  const searchParams = useSearchParams();
  const rawTitle = searchParams.get("title");
  const displayTitle = rawTitle ? `نقشه شناختی ${rawTitle}` : "نقشه شناختی";

  const [isWideScreen, setIsWideScreen] = useState(false);
  const footprintRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsWideScreen(window.innerWidth >= 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
  if (!containerRef.current || !footprintRef.current) return;

  const containerRect = containerRef.current.getBoundingClientRect();
  const containerHeight = containerRect.height;
  const footprintHeight = footprintRef.current.offsetHeight;

  // offset اضافه برای شروع حرکت زودتر
  const offsetStart = 150; // پیکسل (این مقدار رو می‌تونی تغییر بدی)

  // فاصله اسکرول از بالای کانتینر با offset
  let scrollInside = Math.min(
    Math.max(-(containerRect.top - offsetStart), 0),
    containerHeight
  );

  const scrollPercent = scrollInside / containerHeight;
  const maxTranslateY = containerHeight - footprintHeight;
  const translateY = maxTranslateY * scrollPercent;

  footprintRef.current.style.transform = `translateX(-50%) translateY(${translateY}px)`;
};


    window.addEventListener("scroll", handleScroll);
    handleScroll(); // اجرای اولیه
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <Head>
        <title>{displayTitle}</title>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </Head>

      <div className="bg-road">
        <h2 className="infographic-title">{displayTitle}</h2>
      </div>

      <div ref={containerRef} className="infographic-container">

        {isWideScreen ? (
          <div className="timeline-line">
            <div ref={footprintRef} className="footprint" />
          </div>
        ) : (
          <div className="timeline-vertical-line" />
        )}

        {items.map((item, index) => (
          <div
            key={item.id}
            className={`timeline-item ${
              isWideScreen ? (index % 2 === 0 ? "left" : "right") : "center"
            }`}
            style={{ position: "relative", zIndex: 2 }}
          >
            <div
              className="timeline-content-box"
              style={{ borderColor: hexToRgba(item.color, 0.4) }}
            >
              <div
                className="timeline-icon"
                style={{
                  backgroundColor: hexToRgba(item.color),
                  boxShadow: `0 0 12px 3px ${hexToRgba(item.color, 0.5)}`,
                }}
              >
                <div className="icon-inner">
                  <div className="timeline-number">0{item.id}</div>
                  <i className={`${item.icon} fa-lg`}></i>
                </div>
              </div>
              <div className="timeline-text">
                <h4 style={{ textAlign: "right" }}>{item.title}</h4>
                <p style={{ textAlign: "right" }}>{item.description}</p>

                {item.buttonType === "gender" ? (
  <a
    onClick={() => alert("نمایش فرم انتخاب جنسیت")}
      className="glass-button btn btn-primary mt-2"
      style={{ display: "inline-block", width: "120px" }}
  >
    تعیین جنسیت
  </a>
) : (
  item.link && (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="glass-button btn btn-primary mt-2"
      style={{ display: "inline-block", width: "120px" }}
    >
      شروع
    </a>
  )
)}

              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
