import React, { useState } from "react";
import jalaali from "jalaali-js";

const daysOfWeek = [
  "ش", "ی", "د", "س", "چ", "پ", "ج"
];

function PersianCalendar({ selectedDate, onChange }) {
  const [currentDate, setCurrentDate] = useState(selectedDate || new Date());

  const { jy: year, jm: month } = jalaali.toJalaali(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    currentDate.getDate()
  );

  const monthNames = [
    "فروردین", "اردیبهشت", "خرداد",
    "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر",
    "دی", "بهمن", "اسفند"
  ];

  const daysInMonth = jalaali.jalaaliMonthLength(year, month);
  const firstDayGregorian = jalaali.toGregorian(year, month, 1);
  const firstDayOfWeek = new Date(
    firstDayGregorian.gy,
    firstDayGregorian.gm - 1,
    firstDayGregorian.gd
  ).getDay();

  const blankDays = Array(firstDayOfWeek).fill(null);

  function onSelectDay(day) {
    const { gy, gm, gd } = jalaali.toGregorian(year, month, day);
    const newDate = new Date(gy, gm - 1, gd);
    setCurrentDate(newDate);
    onChange && onChange(newDate);
  }

  function prevMonth() {
    let newMonth = month - 1;
    let newYear = year;
    if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    }
    const { gy, gm, gd } = jalaali.toGregorian(newYear, newMonth, 1);
    const newDate = new Date(gy, gm - 1, gd);
    setCurrentDate(newDate);
    onChange && onChange(newDate);
  }

  function nextMonth() {
    let newMonth = month + 1;
    let newYear = year;
    if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    }
    const { gy, gm, gd } = jalaali.toGregorian(newYear, newMonth, 1);
    const newDate = new Date(gy, gm - 1, gd);
    setCurrentDate(newDate);
    onChange && onChange(newDate);
  }

  const isSelected = (day) => {
    if (!selectedDate) return false;
    const { jy, jm, jd } = jalaali.toJalaali(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      selectedDate.getDate()
    );
    return day === jd && month === jm && year === jy;
  };

  const today = new Date();
  const { jy: todayJY, jm: todayJM, jd: todayJD } = jalaali.toJalaali(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate()
  );
  const isToday = (day) =>
    day === todayJD && month === todayJM && year === todayJY;

  return (
    <div className="w-full p-4 bg-[#FAF7F3] rounded-xl shadow-inner border border-[#E6D7C9] text-[#5B4B42] select-none">
      {/* هدر ماه */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={prevMonth}
          className="w-8 h-8 rounded-full border border-transparent hover:border-[#D9C7B8] text-[#A88F7A] hover:text-[#5B4B42] transition"
        >
          ‹
        </button>
        <div className="text-lg font-bold flex items-center gap-2">
          <span>{monthNames[month - 1]}</span>
          <span>{year}</span>
        </div>
        <button
          onClick={nextMonth}
          className="w-8 h-8 rounded-full border border-transparent hover:border-[#D9C7B8] text-[#A88F7A] hover:text-[#5B4B42] transition"
        >
          ›
        </button>
      </div>

      {/* روزهای هفته */}
      <div className="grid grid-cols-7 gap-1 text-center mb-2 font-medium text-sm">
        {daysOfWeek.map((day) => (
          <div
            key={day}
            className="text-[#A88F7A] pb-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* روزهای ماه */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {blankDays.map((_, i) => (
          <div key={"blank" + i} className="p-2"></div>
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const selected = isSelected(day);
          const today = isToday(day);

          return (
            <button
              key={day}
              onClick={() => onSelectDay(day)}
              className={`text-sm py-1.5 rounded-full w-full transition-all duration-150
                ${selected
                  ? "bg-[#D9C7B8] text-[#5B4B42] font-bold shadow"
                  : today
                  ? "border border-[#A88F7A] text-[#5B4B42] font-semibold"
                  : "hover:bg-[#F1E8DF] text-[#5B4B42]"}
              `}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default PersianCalendar;
