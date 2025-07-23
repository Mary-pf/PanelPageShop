'use client';

import React, { useState, useEffect } from 'react';
import moment from 'moment-jalaali';

export default function DatePickerJalali({ onChange, inputClassName = '', disabled = false }) {
  const years = Array.from({ length: 151 }, (_, i) => 1300 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const [daysInMonth, setDaysInMonth] = useState(31);

  const [year, setYear] = useState(1380);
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
  }, [year, month, day]);

  return (
    <div
      className={`d-flex justify-content-between align-items-center p-2 rounded-4 shadow-sm ${disabled ? 'opacity-50' : ''}`}
      style={{
        background: 'rgba(255, 255, 255, 0.6)',
        backdropFilter: 'blur(8px)',
        border: '1px solid #dee2e6',
        gap: '8px',
        userSelect: 'none',
        transition: 'all 0.3s ease-in-out',
      }}
    >
      {/* Icon */}
      <div style={{ color: '#0d6efd', fontSize: '18px', paddingLeft: '8px' }}>
        📅
      </div>

      {/* Selects */}
      <select
        className={`form-select border-0 bg-transparent text-center ${inputClassName}`}
        style={{ width: '80px', fontWeight: '500', color: '#212529' }}
        value={year}
        onChange={e => setYear(Number(e.target.value))}
        disabled={disabled}
      >
        {years.map(y => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>

      <select
        className={`form-select border-0 bg-transparent text-center ${inputClassName}`}
        style={{ width: '65px', fontWeight: '500', color: '#212529' }}
        value={month}
        onChange={e => setMonth(Number(e.target.value))}
        disabled={disabled}
      >
        {months.map(m => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>

      <select
        className={`form-select border-0 bg-transparent text-center ${inputClassName}`}
        style={{ width: '65px', fontWeight: '500', color: '#212529' }}
        value={day}
        onChange={e => setDay(Number(e.target.value))}
        disabled={disabled}
      >
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
    </div>
  );
}
