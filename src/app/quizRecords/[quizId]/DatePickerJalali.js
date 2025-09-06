"use client";

import React, { useState, useEffect } from "react";
import moment from "moment-jalaali";

export default function DatePickerJalali({
  onChange,
  inputClassName = "",
  disabled = false,
}) {
  const now = moment(); // تاریخ امروز (جلالی)
  const currentYear = now.jYear();

  // فقط سال‌های از 1300 تا سال جاری
  const years = Array.from(
    { length: currentYear - 1300 + 1 },
    (_, i) => 1300 + i,
  );
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  // مقدار پیش‌فرض سال، ماه، روز = امروز
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(now.jMonth() + 1);
  const [day, setDay] = useState(now.jDate());

  const [daysInMonth, setDaysInMonth] = useState(31);

  useEffect(() => {
    // تعداد روزهای ماه جاری
    const daysCount = moment.jDaysInMonth(year, month - 1);
    setDaysInMonth(daysCount);

    // اگر روز انتخاب شده از تعداد روزهای ماه بیشتر بود اصلاحش کن
    if (day > daysCount) setDay(daysCount);
  }, [year, month]);

  useEffect(() => {
    // اصلاح مقادیر سال، ماه و روز برای جلوگیری از انتخاب تاریخ آینده

    let newYear = year;
    let newMonth = month;
    let newDay = day;

    // سال بیشتر از سال امروز نباشه
    if (newYear > currentYear) {
      newYear = currentYear;
      setYear(newYear);
    }

    // اگر سال برابر سال امروز بود، ماه نباید بیشتر از ماه امروز باشه
    if (newYear === currentYear && newMonth > now.jMonth() + 1) {
      newMonth = now.jMonth() + 1;
      setMonth(newMonth);
    }

    // اگر سال و ماه برابر امروز بودن، روز نباید بیشتر از روز امروز باشه
    if (
      newYear === currentYear &&
      newMonth === now.jMonth() + 1 &&
      newDay > now.jDate()
    ) {
      newDay = now.jDate();
      setDay(newDay);
    }

    // ارسال مقدار به والد (فرمت: YYYY/MM/DD)
    const formatted = `${newYear}/${newMonth.toString().padStart(2, "0")}/${newDay.toString().padStart(2, "0")}`;
    onChange && onChange(formatted);
  }, [year, month, day]);

  return (
    <div
      className={`d-flex justify-content-between align-items-center p-2 rounded-4 shadow-sm ${disabled ? "opacity-50" : ""}`}
      style={{
        background: "rgba(255, 255, 255, 0.6)",
        backdropFilter: "blur(8px)",
        border: "1px solid #dee2e6",
        gap: "8px",
        userSelect: "none",
        transition: "all 0.3s ease-in-out",
      }}
    >
      {/* آیکون تقویم */}
      <div style={{ color: "#0d6efd", fontSize: "18px", paddingLeft: "8px" }}>
        📅
      </div>

      {/* انتخاب سال */}
      <select
        className={`form-select border-0 bg-transparent text-center ${inputClassName}`}
        style={{ width: "80px", fontWeight: "500", color: "#212529" }}
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        disabled={disabled}
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>

      {/* انتخاب ماه */}
      <select
        className={`form-select border-0 bg-transparent text-center ${inputClassName}`}
        style={{ width: "65px", fontWeight: "500", color: "#212529" }}
        value={month}
        onChange={(e) => setMonth(Number(e.target.value))}
        disabled={disabled}
      >
        {months.map((m) => {
          // اگر سال برابر سال امروز باشد، ماه‌های بعد از ماه امروز را حذف کن
          if (year === currentYear && m > now.jMonth() + 1) return null;
          return (
            <option key={m} value={m}>
              {m}
            </option>
          );
        })}
      </select>

      {/* انتخاب روز */}
      <select
        className={`form-select border-0 bg-transparent text-center ${inputClassName}`}
        style={{ width: "65px", fontWeight: "500", color: "#212529" }}
        value={day}
        onChange={(e) => setDay(Number(e.target.value))}
        disabled={disabled}
      >
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
          // اگر سال و ماه برابر امروز باشند، روزهای بعد از روز امروز را حذف کن
          if (
            year === currentYear &&
            month === now.jMonth() + 1 &&
            d > now.jDate()
          )
            return null;
          return (
            <option key={d} value={d}>
              {d}
            </option>
          );
        })}
      </select>
    </div>
  );
}
