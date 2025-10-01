"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import moment from "moment-jalaali";

export default function DatePickerJalali({
  onChange,
  inputClassName = "",
  disabled = false,
  initialValue = null, // اضافه کردن مقدار اولیه
}) {
  const now = useMemo(() => moment(), []); // فقط یکبار محاسبه شود
  const currentYear = now.jYear();
  const currentMonth = now.jMonth() + 1; // moment.jMonth() از 0 شروع می‌شود
  const currentDay = now.jDate();

  // فقط سال‌های از 1300 تا سال جاری
  const years = useMemo(
    () => Array.from({ length: currentYear - 1300 + 1 }, (_, i) => 1300 + i),
    [currentYear],
  );
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  // اگر مقدار اولیه داده شده، از آن استفاده کن
  const getInitialDate = () => {
    if (initialValue) {
      const parts = initialValue.split("/");
      if (parts.length === 3) {
        return {
          year: parseInt(parts[0]),
          month: parseInt(parts[1]),
          day: parseInt(parts[2]),
        };
      }
    }
    return {
      year: currentYear,
      month: currentMonth,
      day: currentDay,
    };
  };

  const initial = getInitialDate();
  const [year, setYear] = useState(initial.year);
  const [month, setMonth] = useState(initial.month);
  const [day, setDay] = useState(initial.day);

  // محاسبه تعداد روزهای ماه
  const daysInMonth = useMemo(() => {
    return moment.jDaysInMonth(year, month - 1);
  }, [year, month]);

  // تولید آرایه روزها
  const days = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  }, [daysInMonth]);

  // بررسی معتبر بودن تاریخ
  const isValidDate = useCallback(
    (y, m, d) => {
      // بررسی محدوده سال
      if (y < 1300 || y > currentYear) return false;

      // بررسی محدوده ماه
      if (m < 1 || m > 12) return false;

      // بررسی محدوده روز
      const maxDays = moment.jDaysInMonth(y, m - 1);
      if (d < 1 || d > maxDays) return false;

      // بررسی عدم عبور از تاریخ امروز
      if (y > currentYear) return false;
      if (y === currentYear && m > currentMonth) return false;
      if (y === currentYear && m === currentMonth && d > currentDay)
        return false;

      return true;
    },
    [currentYear, currentMonth, currentDay],
  );

  // هندل تغییر سال
  const handleYearChange = useCallback(
    (newYear) => {
      let adjustedMonth = month;
      let adjustedDay = day;

      // اگر سال جدید برابر سال جاری است و ماه از ماه جاری بیشتر است
      if (newYear === currentYear && month > currentMonth) {
        adjustedMonth = currentMonth;
      }

      // بررسی تعداد روزهای ماه در سال جدید
      const newDaysInMonth = moment.jDaysInMonth(newYear, adjustedMonth - 1);
      if (adjustedDay > newDaysInMonth) {
        adjustedDay = newDaysInMonth;
      }

      // اگر تاریخ نهایی از امروز بیشتر است، به امروز تنظیم کن
      if (
        newYear === currentYear &&
        adjustedMonth === currentMonth &&
        adjustedDay > currentDay
      ) {
        adjustedDay = currentDay;
      }

      setYear(newYear);
      setMonth(adjustedMonth);
      setDay(adjustedDay);
    },
    [month, day, currentYear, currentMonth, currentDay],
  );

  // هندل تغییر ماه
  const handleMonthChange = useCallback(
    (newMonth) => {
      let adjustedDay = day;

      // بررسی تعداد روزهای ماه جدید
      const newDaysInMonth = moment.jDaysInMonth(year, newMonth - 1);
      if (adjustedDay > newDaysInMonth) {
        adjustedDay = newDaysInMonth;
      }

      // اگر سال و ماه برابر امروز است و روز از امروز بیشتر است
      if (
        year === currentYear &&
        newMonth === currentMonth &&
        adjustedDay > currentDay
      ) {
        adjustedDay = currentDay;
      }

      setMonth(newMonth);
      setDay(adjustedDay);
    },
    [year, day, currentYear, currentMonth, currentDay],
  );

  // هندل تغییر روز
  const handleDayChange = useCallback((newDay) => {
    setDay(newDay);
  }, []);

  // فراخوانی onChange فقط زمانی که تاریخ معتبر است
  useEffect(() => {
    if (isValidDate(year, month, day)) {
      const formatted = `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
      if (onChange) {
        onChange(formatted);
      }
    }
  }, [year, month, day, onChange, isValidDate]);

  // فیلتر کردن ماه‌های قابل انتخاب
  const availableMonths = useMemo(() => {
    if (year === currentYear) {
      return months.filter((m) => m <= currentMonth);
    }
    return months;
  }, [year, currentYear, currentMonth]);

  // فیلتر کردن روزهای قابل انتخاب
  const availableDays = useMemo(() => {
    if (year === currentYear && month === currentMonth) {
      return days.filter((d) => d <= currentDay);
    }
    return days;
  }, [year, month, days, currentYear, currentMonth, currentDay]);

  return (
    <div
      className={`d-flex justify-content-between align-items-center p-2 rounded-4 shadow-sm ${
        disabled ? "opacity-50" : ""
      }`}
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
        onChange={(e) => handleYearChange(Number(e.target.value))}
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
        onChange={(e) => handleMonthChange(Number(e.target.value))}
        disabled={disabled}
      >
        {availableMonths.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      {/* انتخاب روز */}
      <select
        className={`form-select border-0 bg-transparent text-center ${inputClassName}`}
        style={{ width: "65px", fontWeight: "500", color: "#212529" }}
        value={day}
        onChange={(e) => handleDayChange(Number(e.target.value))}
        disabled={disabled}
      >
        {availableDays.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
    </div>
  );
}
