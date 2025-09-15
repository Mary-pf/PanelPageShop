"use client";

import Head from "next/head";
import "./roadmap.css";
import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AiFillHome } from "react-icons/ai";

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
    description: `آماده شو برای یه گام جذاب دیگه!\nزمان تقریبی: 20 دقیقه`,
    link: "/record",
  },
  {
    id: 3,
    color: "#3cc2e6",
    icon: "fas fa-file-alt",
    title: "وقتشه استراحت کنی",
    description: `بیا یه بازی باحال کنیم تا ذهنت خنک بشه.`,
    link: "https://play.js13kgames.com/space-war/",
  },
  {
    id: 4,
    color: "#f97b57",
    icon: "fas fa-home",
    title: "گام دوم",
    description: `آماده شو برای یه گام جذاب دیگه!\nزمان تقریبی: 5 دقیقه`,
    link: "/record",
  },
  {
    id: 5,
    color: "#8757f9ff",
    icon: "fas fa-home",
    title: "وقتشه استراحت کنی",
    description: `یه کم بازی کن و برگرد پیش من تا ادامه بدیم.`,
    link: "https://play.js13kgames.com/space-war/",
  },
  {
    id: 6,
    color: "#8e44ad",
    icon: "fas fa-globe",
    title: "گام سوم",
    description: `آماده شو برای یه گام جذاب دیگه!\nزمان تقریبی: 30 دقیقه`,
    link: "/record",
  },
  // {
  //   id: 7,
  //   color: "#ad4455ff",
  //   icon: "fas fa-globe",
  //   title: "یکم از خودت بگو",
  //   description: "جنسیت آزمون‌دهنده را انتخاب کنید",
  //   link: "/record",
  // },
];

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const estimateDuration = (testId) => {
  switch (testId) {
    case "MBTI":
      return 20;
    case "SII":
      return 5;
    case "HOLLAND":
      return 15;
    case "GARDNER":
      return 10;
    default:
      return 10;
  }
};

const hexToRgba = (hex, alpha = 0.8) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default function InfographicPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const recordToken = searchParams.get("token");

  const [roadmapData, setRoadmapData] = useState(null);
  const [tests, setTests] = useState([]);
  const [isWideScreen, setIsWideScreen] = useState(false);
  const [reportStatus, setReportStatus] = useState("ساخت");

  const footprintRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsWideScreen(window.innerWidth >= 1024);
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
      const offsetStart = 150;

      let scrollInside = Math.min(
        Math.max(-(containerRect.top - offsetStart), 0),
        containerHeight,
      );

      const scrollPercent = scrollInside / containerHeight;
      const maxTranslateY = containerHeight - footprintHeight;
      const translateY = maxTranslateY * scrollPercent;

      footprintRef.current.style.transform = `translateX(-50%) translateY(${translateY}px)`;
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const patchAnswers = async () => {
    try {
      const token = localStorage.getItem("loginToken");

      if (!token) {
        console.warn("❌ توکن یافت نشد!");
        return;
      }

      const payload = tests.map((t) => ({
        id: t.id,
        answer: t.answer,
      }));

      const res = await fetch(`${API_BASE}/roadmap/${recordToken}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ answers: payload }),
      });

      if (!res.ok) throw new Error("❌ PATCH پاسخ‌ها با خطا مواجه شد");

      console.log("✅ همه پاسخ‌ها با موفقیت ارسال شد");
    } catch (err) {
      console.error("❌ خطا در patchAnswers:", err);
    }
  };

  const fetchResult = async () => {
    try {
      const token = localStorage.getItem("loginToken");

      // const res = await fetch(`https://api.braintest.ir/v1/roadmap/result/${recordToken}/`, {
      const res = await fetch(
        `${API_BASE}
/roadmap/${recordToken}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("❌ خطا در دریافت گزارش نهایی");

      const data = await res.json();
      console.log("✅ گزارش نهایی:", data);
      // اینجا می‌تونی data رو توی state ذخیره کنی یا به صفحه report هدایت بشی
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const allFinished = tests.length > 0 && tests.every((t) => t.is_finished);

    if (allFinished) {
      const runAfterFinish = async () => {
        await patchAnswers();
        await fetchResult();
      };

      runAfterFinish();
    }
  }, [tests]);

  const [items, setItems] = useState([]);
  useEffect(() => {
    if (!recordToken) return;

    const fetchRoadmap = async () => {
      try {
        const res = await fetch(
          `${API_BASE}
/roadmap/${recordToken}/`,
        );
        if (!res.ok) throw new Error("خطا در دریافت داده نقشه شناخت");
        const data = await res.json();
        const roadmap = data.roadmap;
        setRoadmapData(roadmap);

        // فقط رکوردهای آزمون واقعی، نه بازی‌ها یا استراحت
        const testRecords = (roadmap.test_records || []).filter(
          (t) => t.test?.id && !["BREAK", "GAME"].includes(t.test.id),
        );
        setTests(testRecords);

        const dynamicItems = [];

        // مرحله اول ثابت
        dynamicItems.push({
          id: 1,
          color: "#fcb045",
          icon: "fas fa-address-book",
          title: "شروع راه",
          description: "آماده یه سفر مهیج با Braintest هستی؟ پس بزن بریم!",
        });

        const restColors = ["#3cc2e6", "#8757f9ff"];
        const restGames = [
          "https://play.js13kgames.com/space-war/",
          "https://play.js13kgames.com/space-war/",
        ];

        // حالا تو dynamicItems، تست‌ها + آیتم‌های استراحت رو اضافه کن
        (roadmap.test_records || []).forEach((test, index) => {
          dynamicItems.push({
            id: dynamicItems.length + 1,
            color: "#64c963",
            icon: "fas fa-phone",
            title: `گام ${index + 1}`,
            description: `آماده شو برای یه گام جذاب دیگه!\nزمان تقریبی: ${estimateDuration(test.test?.id)} دقیقه`,
            link: "/record",
            test,
          });

          if (index < roadmap.test_records.length - 1) {
            dynamicItems.push({
              id: dynamicItems.length + 1,
              color: restColors[index % restColors.length],
              icon: "fas fa-gamepad",
              title: "وقت استراحته!",
              description: "بیا یه بازی باحال کنیم تا ذهنت خنک بشه.",
              link: restGames[index % restGames.length],
            });
          }
        });

        setItems(dynamicItems);
        const updatedItems = dynamicItems.map((item) => {
          if (item.title?.startsWith("گام")) {
            return {
              ...item,
              description: `${item.description}\n\nتوجه: نتایج این بخش فقط برای شماست و در اختیار والدین یا مربیان قرار نمی‌گیرد.`,
            };
          }
          return item;
        });
        setItems(updatedItems);

        setItems(updatedItems);
      } catch (error) {
        console.error(error);
        alert("خطا در دریافت داده‌ها");
      }
    };

    fetchRoadmap();
  }, [recordToken]);

  // دریافت داده roadmap و آزمون‌ها
  // useEffect(() => {
  //   if (!recordToken) return;

  //   const fetchRoadmap = async () => {
  //     try {
  //       const res = await fetch(`https://api.braintest.ir/v1/roadmap/${recordToken}/`);
  //       if (!res.ok) throw new Error("خطا در دریافت داده نقشه شناخت");
  //       const data = await res.json();
  //       setRoadmapData(data.roadmap);

  //       if (data.roadmap?.test_records) {
  //         setTests(data.roadmap.test_records);
  //       }
  //     } catch (error) {
  //       console.error(error);
  //       alert("خطا در دریافت داده‌ها");
  //     }
  //   };

  //   fetchRoadmap();
  // }, [recordToken]);

  // چک کردن اینکه آیا همه تست‌ها تموم شده‌اند (مثلاً برای نمایش دکمه گزارش)
  const allTestsFinished =
    tests.length > 0 && tests.every((test) => test.is_finished);
  useEffect(() => {
    console.log("roadmapData:", roadmapData);
    console.log("tests:", tests);
    console.log(
      "allTestsFinished:",
      tests.length > 0 && tests.every((t) => t.is_finished),
    );
  }, [roadmapData, tests]);

  return (
    <>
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
        <AiFillHome size={24} />
      </button>
      <Head>
        <title>
          {roadmapData?.roadmap?.title
            ? `نقشه شناختی ${roadmapData.roadmap.title}`
            : "نقشه شناختی"}
        </title>
      </Head>

      <div className="bg-road">
        <h2 className="infographic-title">
          {roadmapData?.roadmap?.title
            ? `نقشه شناختی ${roadmapData.roadmap.title}`
            : "نقشه شناختی"}
        </h2>
      </div>

      {/* {roadmapData?.is_finished && tests.length > 0 && tests.every(t => t.is_finished) && (
  <div style={{ textAlign: "center", marginTop: "40px" }}>
    {roadmapData?.in_generate_ai_waitlist ? (
      <button
        className="glass-button btn btn-secondary"
        style={{
          width: "220px",
          fontSize: "18px",
          padding: "10px 20px",
          opacity: 0.7,
          cursor: "not-allowed",
        }}
        disabled
      >
        گزارش در حال آماده‌سازی است...
      </button>
    ) : (
      <button
        className="glass-button btn btn-success"
        style={{
          width: "220px",
          fontSize: "18px",
          padding: "10px 20px",
        }}
        onClick={() => {
          router.push(`/report/${recordToken}`);
        }}
      >
        مشاهده گزارش نهایی
      </button>
    )}
  </div>
)} */}

      {tests.length > 0 && tests.every((t) => t.is_finished) && (
        <div style={{ textAlign: "center", marginTop: "40px" }}>
          <button
            className="glass-button btn btn-success"
            style={{
              width: "220px",
              fontSize: "18px",
              padding: "10px 20px",
              cursor: roadmapData?.in_generate_ai_waitlist
                ? "not-allowed"
                : "pointer",
              opacity: roadmapData?.in_generate_ai_waitlist ? 0.6 : 1,
            }}
            disabled={
              reportStatus === "درحال‌ساخت" ||
              roadmapData?.in_generate_ai_waitlist
            }
            onClick={async () => {
              if (reportStatus === "ساخت") {
                setReportStatus("درحال‌ساخت");
                await patchAnswers(); // درخواست ساخت گزارش
                setReportStatus("آماده");
              } else if (
                reportStatus === "آماده" &&
                !roadmapData?.in_generate_ai_waitlist
              ) {
                router.push(`/record/result/${recordToken}`);
              }
            }}
          >
            {roadmapData?.in_generate_ai_waitlist
              ? "گزارش در حال آماده‌سازی است"
              : reportStatus === "ساخت"
                ? "ساخت گزارش آزمون"
                : reportStatus === "درحال‌ساخت"
                  ? "در حال ساخت..."
                  : "مشاهده گزارش نهایی"}
          </button>
        </div>
      )}

      <div ref={containerRef} className="infographic-container">
        {isWideScreen ? (
          <div className="timeline-line">
            <div ref={footprintRef} className="footprint" />
          </div>
        ) : (
          <div className="timeline-vertical-line" />
        )}

        {items.map((item, index) => {
          // const test = tests[index]; // میشه دقیق‌تر هم کرد اگر لازم بود
          const test = item.test;

          return (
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
                  <p style={{ whiteSpace: "pre-line", textAlign: "right" }}>
                    {/* متن اصلی */}
                    {item.description.split("\n\n").map((line, idx, arr) => {
                      // اگر آخرین خط هست و هشدار رو داره، استایل بده
                      if (idx === arr.length - 1 && line.startsWith("توجه:")) {
                        return (
                          <strong
                            key={idx}
                            style={{
                              color: "#090b87ff",
                              fontWeight: "bold" /* قرمز Bootstrap */,
                            }}
                          >
                            {line}
                          </strong>
                        );
                      }
                      return (
                        <span key={idx}>
                          {line}
                          <br />
                        </span>
                      );
                    })}
                  </p>

                  {item.link &&
                    (item.link.startsWith("http") ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-button btn btn-primary mt-2"
                        style={{ display: "inline-block", width: "120px" }}
                      >
                        برو بریم
                      </a>
                    ) : test?.is_finished ? (
                      <button
                        className="glass-button btn btn-success mt-2"
                        style={{
                          display: "inline-block",
                          width: "120px",
                          cursor: "default",
                          opacity: 0.8,
                        }}
                        disabled
                      >
                        بریم مرحله بعدی
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          if (recordToken && test) {
                            router.push(
                              `/quizRecords/${test.test?.id}/question/1?token=${test.token}&roadmap=${recordToken}&role=${test.role}`,
                            );
                          } else {
                            alert("توکن یا آزمون یافت نشد!");
                          }
                        }}
                        className="glass-button btn btn-primary mt-2"
                        style={{
                          display: "inline-block",
                          width: "120px",
                          cursor: "pointer",
                        }}
                      >
                        شروع
                      </button>
                    ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {tests.length > 0 && tests.every((t) => t.is_finished) && (
        <div
          style={{
            textAlign: "center",
            marginTop: "20px",
            marginBottom: "30px",
          }}
        >
          <button
            className="glass-button btn btn-success"
            style={{
              width: "220px",
              fontSize: "18px",
              padding: "10px 20px",
              cursor: roadmapData?.in_generate_ai_waitlist
                ? "not-allowed"
                : "pointer",
              opacity: roadmapData?.in_generate_ai_waitlist ? 0.6 : 1,
            }}
            disabled={
              reportStatus === "درحال‌ساخت" ||
              roadmapData?.in_generate_ai_waitlist
            }
            onClick={async () => {
              if (reportStatus === "ساخت") {
                setReportStatus("درحال‌ساخت");
                await patchAnswers(); // درخواست ساخت گزارش
                setReportStatus("آماده");
              } else if (
                reportStatus === "آماده" &&
                !roadmapData?.in_generate_ai_waitlist
              ) {
                router.push(`/record/result/${recordToken}`);
              }
            }}
          >
            {roadmapData?.in_generate_ai_waitlist
              ? "گزارش در حال آماده‌سازی است"
              : reportStatus === "ساخت"
                ? "ساخت گزارش آزمون"
                : reportStatus === "درحال‌ساخت"
                  ? "در حال ساخت..."
                  : "مشاهده گزارش نهایی"}
          </button>
        </div>
      )}
    </>
  );
}
