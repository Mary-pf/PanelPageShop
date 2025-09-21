"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaChartLine, FaGift, FaQuestionCircle, FaRegHandshake, FaSmile, FaUserFriends } from "react-icons/fa";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Swal from "sweetalert2";
import { RiStarLine } from "react-icons/ri";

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
  infoText,
}) {

  const lightBgColors = [
    "linear-gradient(135deg,  #7d9e84eb 0%, #dbe2d7ff 100%)",
    "linear-gradient(135deg, #f3f8f5ff 0%, #ffffff 100%)",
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

    const handleInfoClick = () => {
      Swal.fire({
        title: title,
        html: infoText || "توضیحی موجود نیست",
        icon: "info",
        confirmButtonText: "متوجه شدم",
      });
    };

  return (
    <div
      className="card p-4 shadow-lg rounded-4 mb-4 position-relative"
      style={{
        background: cardBg,
        color: textColor,
        border: "none",
        minHeight: 160,
        height: 180,
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      {/* آیکون راهنما */}
      <FaQuestionCircle
        onClick={handleInfoClick}
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          cursor: "pointer",
          color: accentColor,
          fontSize: "1.3rem",
        }}
      />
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
            <div
              dir="ltr"
              className="fw-extrabold"
              style={{ color: textColor }}
            >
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
  const [data, setData] = useState(null);
  
    useEffect(() => {
      axios
        .get("https://api.braintest.ir/v1/auth/dashboard/")
        .then((res) => setData(res.data))
        .catch((err) => console.error("خطا در دریافت داده:", err));
    }, []);
  
    const renderPoints = (points, isPercent = false) => {
if (points === null) return "امتیازی ثبت نشده است";
const value = isPercent ? `${points}% `: points;

return(
  <span style={{color:points <0 ? "red" : "inherit"}}>{value}</span>
)
    };
  
    if (!data) return <p>در حال بارگذاری...</p>;
  
    // داده‌های نمودار
    const recordsChartData = data.lastRecordsChart.labels.map((label, i) => ({
      name: label,
      value: data.lastRecordsChart.data[i],
    }));
  
    const roadmapsChartData = data.lastRoadmapsChart.labels.map((label, i) => ({
      name: label,
      value: data.lastRoadmapsChart.data[i],
    }));

    const handleChartInfo = (title, text) => {
      Swal.fire({
        title,
        text,
        icon: "info",
        confirmButtonText: "متوجه شدم",
      });
    };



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
        style={
          {
            // filter: "blur(5px)",
            // pointerEvents: "none",
            // userSelect: "none",
          }
        }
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
        <div className="row">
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
          {/* کارت‌ها با دیزاین خودت */}
          <div className="col-md-4">
            <InfoCardAdvanced
              index={1}
              icon={<FaChartLine />}
              title="امتیاز رشد فعالیت"
              subtitle="میزان رشد فعالیت شما در پنل"
              value={renderPoints(data.activityGrowthPoints, true)}
              infoText="این امتیاز براساس رشد میزان فعالیت‌های شما در سایت مانند انجام آزمون، استفاده از ابزارها و ... در 7 روز اخیر محاسبه می‌شود."
            />
          </div>
          <div className="col-md-4">
            <InfoCardAdvanced
              index={2}
              icon={<RiStarLine />}
              title="امتیاز رضایت مراجعان"
              subtitle="میانگین امتیازدهی مراجعان  در ۳۰ روز"
              value={renderPoints(data.patientSatisfactionPoints)}
              infoText="این امتیاز براساس میانگین امتیازات مراجعان شما در پنل BrainTest به واسطه‌ پیامی که برای آنها ارسال می‌شود (در ۳۰ روز) محاسبه می‌شود."
            />
          </div>
          <div className="col-md-4">
            <InfoCardAdvanced
              index={3}
              icon={<FaRegHandshake />}
              title="امتیاز دعوت همکاران"
              subtitle="براساس تعداد همکاران دعوت شده توسط شما"
              value={renderPoints(data.partnerInvitationPoints)}
              infoText="این امتیاز براساس میزان دعوت شما از همکارانتان به پنل BrainTest محاسبه می‌شود <br/> جهت دریافت راهنمایی برای دعوت همکاری با پشتیبانی ارتباط برقرار کنید."
            />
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

          {/* نمودارها */}
          <div className="col-md-6 mt-4">
            <div className="card p-3">
              <FaQuestionCircle
                onClick={() =>
                  handleChartInfo("عنوان نمودار", "متن توضیح مخصوص این نمودار")
                }
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  cursor: "pointer",
                  color: darkMode ? "#60a5fa" : "#52796f",
                  fontSize: "1.3rem",
                }}
                className="mt-1"
              />

              <h5 className="mb-3 me-4">آزمون‌های تکمیل شده در 3 ماه اخیر</h5>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={recordsChartData}>
                  <CartesianGrid stroke="#eee" />
                  <XAxis dataKey="name" />
                  <YAxis tick={{ dx: -30 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#8884d8" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-md-6 mt-4">
            <div className="card p-3">
              <FaQuestionCircle
                onClick={() =>
                  handleChartInfo(
                    "نمودار نقشه شناخت",
                    "این نمودار تعداد نقشه شناخت‌های تکمیل شده توسط شما در ۳ ماه اخیر را نشان می‌دهد.",
                  )
                }
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  cursor: "pointer",
                  color: darkMode ? "#60a5fa" : "#52796f",
                  fontSize: "1.3rem",
                }}
                className="ms-2 mt-1"
              />
              <h5 className="mb-3 me-4">
                نقشه شناخت‌های تکمیل شده در 3 ماه اخیر
              </h5>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={roadmapsChartData}>
                  <CartesianGrid stroke="#eee" />
                  <XAxis dataKey="name" />
                  <YAxis tick={{ dx: -30 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#82ca9d" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  </>
);
};



export default DashboardContent;