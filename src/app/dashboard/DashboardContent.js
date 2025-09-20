"use client";

import React, { useEffect, useState } from "react";
import {
  FaCalendarAlt,
  FaGift,
  FaRedo,
  FaRegClock,
  FaUser,
  FaUsers,
} from "react-icons/fa";
import { MdEvent } from "react-icons/md";
import Chart from "react-apexcharts";
import Calendar from "react-calendar";
import { Modal, Button } from "react-bootstrap";
import DonutChartWithLegend from "./ChartPie";
import { GiTwoCoins } from "react-icons/gi";

function InfoCard({
  icon,
  title,
  value,
  isProgress = false,
  percent = 0,
  isClickable = false,
  onClick,
  darkMode,
  index = 0,
}) {
  const cardBg = darkMode ? "#374151" : "#ffffff";
  const accentColor = darkMode ? "#60a5fa" : "#354f52"; // سبز زیتونی تیره
  const subTextColor = darkMode ? "#a0aec0" : "#6b705c";
  const textColor = darkMode ? "#e0e6f0" : "#222";
  const progressColor = darkMode ? "#22c55e" : "#84a98c"; // رنگ مکمل
  const borderColor = darkMode ? "#334155" : "#a3b18a";
  const pieColors = darkMode
    ? ["#60a5fa", "#3b82f6", "#2563eb", "#93c5fd"]
    : ["#84a98c", "#cad2c5", "#a3b18a", "#52796f"]; // رنگ‌های هماهنگ لایت

  return (
    <div
      className="card p-4 shadow-sm rounded-4 mb-3"
      style={{
        cursor: isClickable ? "pointer" : "default",
        minHeight: 120,
        backgroundColor: cardBg,
        color: textColor,
        border: `1px solid ${borderColor}`,
      }}
      onClick={isClickable ? onClick : undefined}
    >
      <div className="d-flex gap-3 align-items-start">
        <div
          className="icon-box rounded-circle d-flex justify-content-center align-items-center"
          style={{
            width: 70,
            height: 70,
            background: darkMode
              ? "linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)"
              : "linear-gradient(135deg, #256d85 0%, #84a98c 100%)",
            color: "white",
            fontSize: "2rem",
            flexShrink: 0,
            boxShadow: `0 0 12px ${accentColor}bb`,
          }}
        >
          {icon}
        </div>
        <div className="flex-grow-1">
          <div
            className="fw-semibold small"
            style={{ color: subTextColor, marginBottom: 6 }}
          >
            {title}
          </div>
          {isProgress ? (
            <>
              <div className="fw-bold fs-5" style={{ color: textColor }}>
                {value}
              </div>
              <div
                className="progress mt-2"
                style={{
                  height: "6px",
                  backgroundColor: darkMode ? "#1e293b" : "#dbe5d4",
                }}
              >
                <div
                  className="progress-bar"
                  style={{
                    backgroundColor: progressColor,
                    width: `${percent}%`,
                  }}
                />
              </div>
            </>
          ) : (
            <div className="fw-bold fs-5" style={{ color: accentColor }}>
              {value}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCardAdvanced({
  icon,
  title,
  value,
  subtitle,
  changePercent,
  isIncrease = true,
  isProgress = false,
  percent = 0,
  isClickable = false,
  onClick,
  darkMode,
  index = 0,
  animateValue = false,
  showCurrency = false,
}) {
  // تعریف رنگ پس‌زمینه یکی در میون برای لایت مود
  const lightBgColors = [
    "linear-gradient(135deg,  #7d9e84eb 0%, #dbe2d7ff 100%)",
    "linear-gradient(135deg, #f3f8f5ff 0%, #ffffff 100%)", // رنگ دوم متفاوت
  ];

  // در حالت تیره همچنان همان گرادیانت قبلی باشد
  const darkBg = "linear-gradient(135deg, #1f2937 0%, #374151 100%)";

  // پس‌زمینه انتخاب شده بر اساس حالت تاریک یا روشن و ایندکس کارت
  const cardBg = darkMode
    ? darkBg
    : lightBgColors[index % lightBgColors.length];

  const textColor = darkMode ? "#e0e6f0" : "#1e293b";
  const subTextColor = darkMode ? "#94a3b8" : "#475569";
  const positiveColor = "#ecf4efff";
  const negativeColor = "#ef4444";
  const accentColor = darkMode ? "#d1e1f5ff" : "#0c4a6e";

  // انیمیشن شمارش عدد ساده

  const [displayValue, setDisplayValue] = useState(animateValue ? 0 : value);

  useEffect(() => {
    if (!animateValue || typeof value !== "number") {
      setDisplayValue(value);
      return;
    }

    const end = value;
    const duration = 4000;
    const frameRate = 30;
    const totalFrames = Math.round(duration / (1000 / frameRate));
    let currentFrame = 0;

    const counter = setInterval(() => {
      currentFrame++;
      const progress = currentFrame / totalFrames;
      const currentValue = Math.floor(end * progress);
      setDisplayValue(currentValue.toLocaleString());

      if (currentFrame >= totalFrames) {
        clearInterval(counter);
        setDisplayValue(end.toLocaleString());
      }
    }, 1000 / frameRate);

    return () => clearInterval(counter);
  }, [value, animateValue]);

  return (
    <div
      className="card p-4 shadow-lg rounded-4 mb-4"
      style={{
        background: cardBg,
        color: textColor,
        border: "none",
        minHeight: 160,
        height: 180,
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        cursor: isClickable ? "pointer" : "default",
      }}
      onClick={isClickable ? onClick : undefined}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-8px)";
        e.currentTarget.style.boxShadow = `0 15px 30px ${accentColor}88`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div className="d-flex align-items-center gap-4">
        <div
          className="rounded-circle d-flex justify-content-center align-items-center"
          style={{
            width: 70,
            height: 70,
            background: darkMode
              ? "linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)"
              : "linear-gradient(135deg, #256d85 0%, #84a98c 100%)",
            color: "white",
            fontSize: "2rem",
            flexShrink: 0,
            boxShadow: `0 0 12px ${accentColor}bb`,
          }}
        >
          {icon}
        </div>
        <div className="flex-grow-1">
          <h5
            className="fw-bold mb-1"
            style={{ color: accentColor, fontSize: "1.25rem" }}
          >
            {title}
          </h5>
          {subtitle && (
            <p
              className="mb-3"
              style={{ color: subTextColor, fontSize: "0.9rem" }}
            >
              {subtitle}
            </p>
          )}
          <div className="d-flex align-items-center gap-2">
            <div className="fw-extrabold" style={{ color: textColor }}>
              {displayValue}{" "}
              {showCurrency && <span style={{ fontSize: "1rem" }}>تومان</span>}
            </div>

            {typeof changePercent === "number" && (
              <div
                className="d-flex flex-column align-items-center"
                style={{ minWidth: 60 }}
              >
                <div
                  style={{
                    color: isIncrease ? positiveColor : negativeColor,
                    fontWeight: "700",
                    fontSize: "1.1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  {isIncrease ? "↑" : "↓"}
                  <span>{Math.abs(changePercent)}%</span>
                </div>
                <div
                  style={{
                    height: 5,
                    width: "100%",
                    backgroundColor: darkMode ? "#1e293b" : "#dbe5d4",
                    borderRadius: 10,
                    marginTop: 6,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(Math.abs(changePercent), 100)}%`,
                      backgroundColor: isIncrease
                        ? positiveColor
                        : negativeColor,
                      height: "100%",
                      borderRadius: 10,
                      transition: "width 0.6s ease",
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const DashboardContent = ({
  showCalendarModal,
  setShowCalendarModal,
  selectedDate,
  setSelectedDate,
  darkMode,
}) => {
  const bgColor = darkMode ? "#1e293b" : "#f0f4ef";
  const accentColor = darkMode ? "#60a5fa" : "#52796f";
  const cardBg = darkMode ? "#374151" : "#ffffff";
  const pieSeries = [44, 55, 13, 43];
  const pieLabels = ["تست‌ها", "مراجعین", "اشتراک‌ها", "جلسات"];

  return (
    <>
      <div
        className="content p-4"
        style={{
          backgroundColor: bgColor,
          minHeight: "100vh",
          color: darkMode ? "#e0e6f0" : "#222",
        }}
      >
        <div
          style={{
            filter: "blur(5px)",
            pointerEvents: "none",
            userSelect: "none",
          }}
        >
          <div className="d-flex justify-content-center mb-4">
            <div
              className="mb-4 px-4 py-2 rounded-4 text-center mx-auto"
              style={{
                background: darkMode ? "#1f2937" : "rgb(240, 244, 239)",
                // borderLeft: `5px solid ${accentColor}`,
                // borderRight: `5px solid ${accentColor}`,
                transition: "all 0.3s ease",
                display: "inline-block",
                textAlign: "center",
              }}
            >
              <h4
                className="fw-bold mb-0"
                style={{
                  color: accentColor,
                  // fontSize: "1.6rem",
                  // textShadow: `inset 41px 4px 61px 7px rgba(202, 227, 190, 1)`,
                }}
              >
                گزارش کامل و لحظه‌ای عملکرد شما
              </h4>      
<hr />
            </div>
          </div>
          <h6
            className="my-3"
            style={{
              fontWeight: "bolder",
              color: accentColor,
              textAlign: "center",
              fontSize: "1.4rem",
            }}
          >
            امتیازهای موثر بر ارجاع
          </h6>

          <div className="row mb-4 gx-4">
            <div className="col-lg-12">
              <div className="row gx-3">
                <div className="col-md-4">
                  <InfoCardAdvanced
                    index={1}
                    icon={<GiTwoCoins />}
                    title="امتیاز رضایت مراجعان"
                    value="۶ از ۱۰"
                    subtitle="میانگین امتیازدهی مراجعان  در ۳۰ روز"
                    darkMode={darkMode}
                    animateValue={true}
                    // showCurrency={true}
                  />
                </div>
                <div className="col-md-4">
                  <InfoCardAdvanced
                    index={0}
                    icon={<FaUsers />}
                    title="امتیاز دعوت همکاران"
                    subtitle="براساس تعداد همکاران دعوت شده توسط شما"
                    value="۱۸ از ۲۰"
                    // changePercent={8.5}
                    isIncrease={true}
                    darkMode={darkMode}
                    // animateValue={true}
                    // showCurrency={true}
                  />
                </div>
                <div className="col-md-4">
                  <InfoCardAdvanced
                    index={1}
                    icon={<FaGift />}
                    title="امتیاز رشد"
                    value="۶۸٪"
                    // isProgress
                    percent={60}
                    subtitle="میزان رشد فعالیت شما در پنل"
                    //   isIncrease={true}
                    darkMode={darkMode}
                  />
                </div>
                {/* <div className="col-md-4">
                  <InfoCardAdvanced
                    index={1}
                    icon={<FaGift />}
                    title="باقی‌مانده اشتراک"
                    value="۱۵ روز"
                    isProgress
                    percent={60}
                    subtitle="افزایش ۸.۵٪ نسبت به ماه گذشته"
                    //   isIncrease={true}
                    darkMode={darkMode}
                  />
                </div>
                <div className="col-md-4">
                  <InfoCardAdvanced
                    index={1}
                    icon={<FaRedo />}
                    title="میزان بازگشت وجه"
                    value="۲۵٪"
                    subtitle="افزایش ۸.۵٪ نسبت به ماه گذشته"
                    //   isIncrease={true}
                    darkMode={darkMode}
                  />
                </div>
                <div className="col-md-4">
                  <InfoCardAdvanced
                    index={0}
                    icon={<FaCalendarAlt />}
                    title="تقویم روزهای کاری"
                    value="مشاهده"
                    isClickable
                    onClick={() => setShowCalendarModal(true)}
                    subtitle="افزایش ۸.۵٪ نسبت به ماه گذشته"
                    //   isIncrease={true}
                    darkMode={darkMode}
                  /> */}
                {/* <InfoCard icon={<FaCalendarAlt />} title="تقویم کاری" value="مشاهده" isClickable onClick={() => setShowCalendarModal(true)} darkMode={darkMode} /> */}
                {/* </div> */}
              </div>
            </div>
            {/* <div className="col-lg-4 d-flex justify-content-center align-items-start">
              <div
                className="card rounded-4 p-3 shadow-sm"
                style={{
                  width: "100%",
                  maxWidth: 350,
                  backgroundColor: cardBg,
                }}
              >
                <h5 className="text-center mb-3" style={{ color: accentColor }}>
                  تقسیم‌بندی درآمد
                </h5>
                <DonutChartWithLegend darkMode={darkMode} />
              </div>
            </div> */}
          </div>

          <h6
            className="my-3"
            style={{
              fontWeight: "bolder",
              color: accentColor,
              textAlign: "center",
              fontSize: "1.4rem",
            }}
          >
            نمودارهای خلاصه عملکرد
          </h6>
          <div className="row mb-4 gx-4">
            {/* ستون اول: دو کارت + نمودار دایره‌ای */}
            <div className="col-md-6">
              <div className="row gy-3">
                {/* 📊 نمودار دایره‌ای کوچیک */}
                <div className="col-12">
                  <div
                    className="card shadow-sm rounded-4 p-4"
                    style={{
                      background: darkMode
                        ? "linear-gradient(145deg, #0f172a, #1e293b)"
                        : "linear-gradient(145deg, #f8fafc, #e2e8f0)",
                      boxShadow: darkMode
                        ? "8px 8px 20px #0b1120, -8px -8px 20px #1c2a3a"
                        : "8px 8px 20px #cbd5e1, -8px -8px 20px #ffffff",
                      border: "1px solid",
                      borderColor: darkMode ? "#1e293b" : "#d1d5db",
                      transition: "all 0.4s ease",
                    }}
                  >
                    <h5
                      className="mb-4 fw-bold text-center"
                      style={{
                        color: accentColor,
                        fontSize: "1.3rem",
                        textShadow: `1px 1px 2px ${accentColor}55`,
                        borderBottom: `2px dashed ${accentColor}`,
                        paddingBottom: "0.5rem",
                      }}
                    >
                      📊 آزمون‌های تکمیل شده در 3 ماه اخیر
                    </h5>

                    <Chart
                      options={{
                        chart: {
                          id: "income-chart",
                          toolbar: { show: false },
                          background: "transparent",
                          zoom: { enabled: false },
                        },
                        xaxis: {
                          categories: ["فروردین", "اردیبهشت", "خرداد", "تیر"],
                          labels: {
                            style: {
                              colors: darkMode ? "#cbd5e1" : "#5e5e5e",
                              fontWeight: "bold",
                              fontSize: "13px",
                            },
                          },
                          axisTicks: { show: false },
                          axisBorder: {
                            color: darkMode ? "#475569" : "#c3c6c5",
                          },
                        },
                        yaxis: {
                          labels: {
                            style: {
                              colors: darkMode ? "#cbd5e1" : "#5e5e5e",
                              fontWeight: 500,
                              fontSize: "13px",
                            },
                          },
                        },
                        stroke: {
                          curve: "smooth",
                          width: 3,
                        },
                        fill: {
                          type: "gradient",
                          gradient: {
                            shadeIntensity: 1,
                            opacityFrom: 0.6,
                            opacityTo: 0.1,
                            stops: [0, 90, 100],
                            colorStops: darkMode
                              ? [
                                  { offset: 0, color: "#7c3aed", opacity: 0.6 },
                                  {
                                    offset: 100,
                                    color: "#6366f1",
                                    opacity: 0.1,
                                  },
                                ]
                              : [
                                  { offset: 0, color: "#84a98c", opacity: 0.6 },
                                  {
                                    offset: 100,
                                    color: "#cad2c5",
                                    opacity: 0.1,
                                  },
                                ],
                          },
                        },
                        colors: darkMode ? ["#8b5cf6"] : ["#52796f"],
                        grid: {
                          borderColor: darkMode ? "#334155" : "#e0e4dc",
                          strokeDashArray: 5,
                          xaxis: { lines: { show: false } },
                          yaxis: { lines: { show: true } },
                        },
                        tooltip: {
                          theme: darkMode ? "dark" : "light",
                          style: {
                            fontSize: "13px",
                            fontWeight: "bold",
                          },
                          marker: {
                            show: true,
                            fillColors: darkMode ? ["#8b5cf6"] : ["#84a98c"],
                          },
                        },
                        markers: {
                          size: 4,
                          colors: ["white"],
                          strokeColors: darkMode ? "#8b5cf6" : "#52796f",
                          strokeWidth: 3,
                        },
                      }}
                      series={[
                        {
                          name: "درآمد",
                          data: [400, 700, 1000, 900],
                        },
                      ]}
                      type="area"
                      height={350}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="row gy-3">
                {/* 📊 نمودار دایره‌ای کوچیک */}
                <div className="col-12">
                  <div
                    className="card shadow-sm rounded-4 p-4"
                    style={{
                      background: darkMode
                        ? "linear-gradient(145deg, #0f172a, #1e293b)"
                        : "linear-gradient(145deg, #f8fafc, #e2e8f0)",
                      boxShadow: darkMode
                        ? "8px 8px 20px #0b1120, -8px -8px 20px #1c2a3a"
                        : "8px 8px 20px #cbd5e1, -8px -8px 20px #ffffff",
                      border: "1px solid",
                      borderColor: darkMode ? "#1e293b" : "#d1d5db",
                      transition: "all 0.4s ease",
                    }}
                  >
                    <h5
                      className="mb-4 fw-bold text-center"
                      style={{
                        color: accentColor,
                        fontSize: "1.3rem",
                        textShadow: `1px 1px 2px ${accentColor}55`,
                        borderBottom: `2px dashed ${accentColor}`,
                        paddingBottom: "0.5rem",
                      }}
                    >
                      📊 نقشه شناخت‌های تکمیل شده در 3 ماه اخیر
                    </h5>

                    <Chart
                      options={{
                        chart: {
                          id: "income-chart",
                          toolbar: { show: false },
                          background: "transparent",
                          zoom: { enabled: false },
                        },
                        xaxis: {
                          categories: ["فروردین", "اردیبهشت", "خرداد", "تیر"],
                          labels: {
                            style: {
                              colors: darkMode ? "#cbd5e1" : "#5e5e5e",
                              fontWeight: "bold",
                              fontSize: "13px",
                            },
                          },
                          axisTicks: { show: false },
                          axisBorder: {
                            color: darkMode ? "#475569" : "#c3c6c5",
                          },
                        },
                        yaxis: {
                          labels: {
                            style: {
                              colors: darkMode ? "#cbd5e1" : "#5e5e5e",
                              fontWeight: 500,
                              fontSize: "13px",
                            },
                          },
                        },
                        stroke: {
                          curve: "smooth",
                          width: 3,
                        },
                        fill: {
                          type: "gradient",
                          gradient: {
                            shadeIntensity: 1,
                            opacityFrom: 0.6,
                            opacityTo: 0.1,
                            stops: [0, 90, 100],
                            colorStops: darkMode
                              ? [
                                  { offset: 0, color: "#7c3aed", opacity: 0.6 },
                                  {
                                    offset: 100,
                                    color: "#6366f1",
                                    opacity: 0.1,
                                  },
                                ]
                              : [
                                  { offset: 0, color: "#84a98c", opacity: 0.6 },
                                  {
                                    offset: 100,
                                    color: "#cad2c5",
                                    opacity: 0.1,
                                  },
                                ],
                          },
                        },
                        colors: darkMode ? ["#8b5cf6"] : ["#52796f"],
                        grid: {
                          borderColor: darkMode ? "#334155" : "#e0e4dc",
                          strokeDashArray: 5,
                          xaxis: { lines: { show: false } },
                          yaxis: { lines: { show: true } },
                        },
                        tooltip: {
                          theme: darkMode ? "dark" : "light",
                          style: {
                            fontSize: "13px",
                            fontWeight: "bold",
                          },
                          marker: {
                            show: true,
                            fillColors: darkMode ? ["#8b5cf6"] : ["#84a98c"],
                          },
                        },
                        markers: {
                          size: 4,
                          colors: ["white"],
                          strokeColors: darkMode ? "#8b5cf6" : "#52796f",
                          strokeWidth: 3,
                        },
                      }}
                      series={[
                        {
                          name: "درآمد",
                          data: [400, 700, 1000, 900],
                        },
                      ]}
                      type="area"
                      height={350}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ستون دوم: سه کارت زیر هم */}
            {/* <div className="col-md-6">
              <div className="row gy-3">
                <div className="col-12">
                  <InfoCard
                    icon={<FaUser />}
                    title="جلسه بعدی"
                    value="..."
                    darkMode={darkMode}
                  />
                </div>
                <div className="col-12">
                  <InfoCard
                    icon={<FaRegClock />}
                    title="مجموع ساعت جلسات"
                    value="60 ساعت"
                    darkMode={darkMode}
                  />
                </div>
                <div className="col-12">
                  <InfoCard
                    icon={<FaCalendarAlt />}
                    title="تقویم روزهای کاری"
                    value="مشاهده"
                    isClickable
                    onClick={() => setShowCalendarModal(true)}
                    darkMode={darkMode}
                  />
                </div>
              </div>
            </div> */}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: "20%",
            left: "50%",
            transform: "translateX(-50%)",
            maxWidth: 600,
            padding: "1.5rem 1rem",
            background: "rgba(255,255,255,0.15)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderRadius: 15,
            color: darkMode
              ? "rgba(219, 234, 254, 0.9)"
              : "rgba(30, 41, 59, 0.85)",
            fontSize: "1.7rem",
            fontWeight: "600",
            textAlign: "center",
            zIndex: 10,
            userSelect: "none",
            boxShadow: darkMode
              ? "0 4px 12px rgba(96, 165, 250, 0.4)"
              : "0 4px 12px rgba(132, 169, 140, 0.3)",
            fontFamily: "'Vazirmatn', sans-serif",
            letterSpacing: "0.02em",
            lineHeight: 1.4,
          }}
        >
          به زودی ...
          <br />
          روی
          <svg
            stroke="currentColor"
            fill="currentColor"
            strokeWidth="0"
            viewBox="0 0 16 16"
            className="menu-icon"
            height="24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
            ></path>
          </svg>
          در نوار بالا کلیک کنید تا سایر قابلیت‌های پنل را مشاهده بکنید.
        </div>
      </div>

      {/* <Modal
        show={showCalendarModal}
        onHide={() => setShowCalendarModal(false)}
        centered
        size="lg"
      >
        <Modal.Header
          closeButton
          style={{ borderBottom: `1px solid ${accentColor}` }}
        >
          <Modal.Title style={{ color: accentColor, fontWeight: "700" }}>
            تقویم کاری
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: bgColor }}>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            locale="fa-IR"
            className="rounded-4 shadow-lg"
          />
          <div
            className="mt-4 text-center"
            style={{
              fontWeight: "700",
              color: accentColor,
              fontSize: "1.3rem",
            }}
          >
            تاریخ انتخاب‌شده:{" "}
            <span>
              {selectedDate
                ? selectedDate.toLocaleDateString("fa-IR")
                : "تاریخی انتخاب نشده"}
            </span>
          </div>
        </Modal.Body>
        <Modal.Footer style={{ borderTop: `1px solid ${accentColor}` }}>
          <Button
            variant="outline-primary"
            onClick={() => setShowCalendarModal(false)}
            style={{ fontWeight: "600" }}
          >
            بستن
          </Button>
        </Modal.Footer>
      </Modal> */}
    </>
  );
};

export default DashboardContent;
