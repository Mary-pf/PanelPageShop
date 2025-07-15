'use client';

import React, { useState } from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

export default function DatePickerJalali({ onChange }) {
  const [date, setDate] = useState(null);

  return (
    <DatePicker
      calendar={persian}
      locale={persian_fa}
      value={date}
      onChange={date => {
        setDate(date);
        if (date) {
          onChange(date.format("YYYY/MM/DD"));
        } else {
          onChange('');
        }
      }}
      placeholder="تاریخ تولد را انتخاب کنید"
      className="form-control"
      inputClass="form-control"
      calendarPosition="bottom-right"
      style={{border: "none"}}
    />
  );
}
