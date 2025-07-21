'use client';

import React, { useState, useEffect } from 'react';
import moment from 'moment-jalaali';

export default function DatePickerJalali({ onChange, inputClassName = '', disabled = false }) {
  const years = Array.from({ length: 151 }, (_, i) => 1300 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const [daysInMonth, setDaysInMonth] = useState(31);

  const [year, setYear] = useState(1400);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);

  useEffect(() => {
    const daysCount = moment.jDaysInMonth(month - 1, year);
    setDaysInMonth(daysCount);
    if (day > daysCount) setDay(daysCount);
  }, [year, month]);

  useEffect(() => {
    const formatted = `${year}/${month.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}`;
    onChange && onChange(formatted);
  }, [year, month, day, onChange]);

  const selectStyle = {
    minWidth: 80,
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'border-color 0.3s',
    paddingRight: '32px', // فضای بیشتر برای فلش
    appearance: 'none',   // مخفی کردن فلش پیشفرض مرورگر
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg fill='none' stroke='%23006bff' stroke-width='2' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M6 9l6 6 6-6'%3E%3C/path%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 10px center',
    backgroundSize: '16px 16px',
  };

  return (
    <div className={`d-flex gap-2 align-items-center ${disabled ? 'opacity-50' : ''}`} style={{ userSelect: 'none' }}>
      {/* سال */}
      <select
        className={`form-select form-select-sm shadow-sm border-primary rounded-3 ${inputClassName}`}
        value={year}
        onChange={e => setYear(Number(e.target.value))}
        disabled={disabled}
        aria-label="انتخاب سال"
        style={selectStyle}
        onFocus={e => (e.target.style.borderColor = '#0d6efd')}
        onBlur={e => (e.target.style.borderColor = '')}
      >
        {years.map(y => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>

      {/* ماه */}
      <select
        className={`form-select form-select-sm shadow-sm border-primary rounded-3 ${inputClassName}`}
        value={month}
        onChange={e => setMonth(Number(e.target.value))}
        disabled={disabled}
        aria-label="انتخاب ماه"
        style={{ ...selectStyle, minWidth: 60 }}
        onFocus={e => (e.target.style.borderColor = '#0d6efd')}
        onBlur={e => (e.target.style.borderColor = '')}
      >
        {months.map(m => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>

      {/* روز */}
      <select
        className={`form-select form-select-sm shadow-sm border-primary rounded-3 ${inputClassName}`}
        value={day}
        onChange={e => setDay(Number(e.target.value))}
        disabled={disabled}
        aria-label="انتخاب روز"
        style={{ ...selectStyle, minWidth: 60 }}
        onFocus={e => (e.target.style.borderColor = '#0d6efd')}
        onBlur={e => (e.target.style.borderColor = '')}
      >
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
    </div>
  );
}
