// components/DatePickerJalali.js
'use client';

import React, { useState } from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";

export default function DatePickerJalali({ value, onChange, onBlur, name, error, touched }) {
  const today = new DateObject();

  return (
    <div>
      <DatePicker
        calendar={persian}
        locale={persian_fa}
        value={value}
        onChange={date => {
          if (date) {
            onChange({ target: { name, value: date.format("jYYYY/jMM/jDD") } });
          } else {
            onChange({ target: { name, value: "" } });
          }
        }}
        maxDate={today}
        placeholder="تاریخ تولد را انتخاب کنید"
        className={error && touched ? "form-control is-invalid" : "form-control"}
        inputClass="form-control"
        calendarPosition="bottom-right"
        style={{ border: "none" }}
        onBlur={onBlur}
      />
      {error && touched && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
