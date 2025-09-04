"use client";

import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.rtl.min.css";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

// تبدیل اعداد فارسی به انگلیسی
function persianToEnglishDigits(str) {
  if (!str) return "";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  const englishDigits = "0123456789";
  return str.replace(/[۰-۹]/g, (d) => englishDigits[persianDigits.indexOf(d)]);
}

export default function InvoiceInfoForm({ formData, setFormData, onSaved }) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // هنگام تغییر، خطای قبلی را پاک کن
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // اعتبارسنجی
  const validate = () => {
    const errs = {};
    const payload = { ...formData };
    [
      "mobile",
      "post_code",
      "registration_code",
      "national_code",
      "phone",
    ].forEach((f) => {
      if (payload[f]) payload[f] = persianToEnglishDigits(payload[f]);
    });

    if (!payload.city) errs.city = "لطفاً شهر را وارد کنید";

    if (!payload.post_code) {
      errs.post_code = "لطفاً کد پستی را وارد کنید";
    } else if (!/^\d{10}$/.test(payload.post_code)) {
      errs.post_code = "کد پستی باید دقیقاً ۱۰ رقم باشد";
    }

    if (!payload.address) errs.address = "لطفاً آدرس را وارد کنید";

    if (formData.is_legal_person) {
      if (!payload.co_name) errs.co_name = "لطفاً نام شرکت را وارد کنید";
      if (!payload.registration_code)
        errs.registration_code = "لطفاً شماره ثبت را وارد کنید";
      if (!payload.national_id)
        errs.national_id = "لطفاً شناسه ملی را وارد کنید";
      if (payload.phone && !/^\d{8,12}$/.test(payload.phone))
        errs.phone = "تلفن ثابت باید بین ۸ تا ۱۲ رقم باشد";
    } else {
      if (!payload.first_name) errs.first_name = "لطفاً نام را وارد کنید";
      if (!payload.last_name)
        errs.last_name = "لطفاً نام خانوادگی را وارد کنید";
      if (!payload.national_code) {
        errs.national_code = "لطفاً کد ملی را وارد کنید";
      } else if (!/^\d{10}$/.test(payload.national_code)) {
        errs.national_code = "کد ملی باید ۱۰ رقم باشد";
      }
      if (!payload.mobile) {
        errs.mobile = "لطفاً شماره موبایل را وارد کنید";
      } else if (!/^09\d{9}$/.test(payload.mobile)) {
        errs.mobile = "شماره موبایل باید ۱۱ رقم و با 09 شروع شود";
      }
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("loginToken");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const payload = { ...formData };
      [
        "mobile",
        "post_code",
        "registration_code",
        "national_code",
        "phone",
      ].forEach((f) => {
        if (payload[f]) payload[f] = persianToEnglishDigits(payload[f]);
      });

      const res = await axios.post(`${API_BASE}/pay/invoice`, payload, {
        headers,
      });

      const returned =
        res.data?.data?.official_information ??
        res.data?.data ??
        res.data ??
        null;

      alert("✅ اطلاعات با موفقیت ثبت شد.");

      if (typeof onSaved === "function") onSaved(returned);
    } catch (err) {
      console.error("❌ خطا در ارسال:", err);
      alert("❌ خطا در ارسال اطلاعات.");
    } finally {
      setLoading(false);
    }
  };

  const renderError = (field) =>
    errors[field] ? (
      <div className="text-danger mt-1" style={{ fontSize: "0.9rem" }}>
        {errors[field]}
      </div>
    ) : null;

  return (
    <div className="container" dir="rtl">
      <div className="card rounded-4 border-0 p-4 bg-white">
        <div className="justify-content-center mb-4">
          <div className="form-check form-check-inline" dir="rtl">
            <label className="form-check-label fw-bold" htmlFor="legalRadio">
              <input
                className="form-check-input"
                type="radio"
                name="is_legal_person"
                id="legalRadio"
                checked={!!formData.is_legal_person}
                onChange={() =>
                  setFormData((prev) => ({ ...prev, is_legal_person: true }))
                }
              />
              شخص حقوقی
            </label>
          </div>
          <div className="form-check form-check-inline">
            <label className="form-check-label fw-bold" htmlFor="naturalRadio">
              <input
                className="form-check-input"
                type="radio"
                name="is_legal_person"
                id="naturalRadio"
                checked={!formData.is_legal_person}
                onChange={() =>
                  setFormData((prev) => ({ ...prev, is_legal_person: false }))
                }
              />
              شخص حقیقی
            </label>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="row g-3"
          style={{ maxWidth: 400, margin: "0 auto" }}
        >
          <div className="col-12">
            <label htmlFor="city" style={{ paddingRight: 12 }}>
              شهر
            </label>
            <input
              type="text"
              className="form-control"
              name="city"
              id="city"
              value={formData.city ?? ""}
              onChange={handleChange}
              placeholder="شهر"
            />
            {renderError("city")}
          </div>

          <div className="col-12">
            <label htmlFor="post_code" style={{ paddingRight: 12 }}>
              کد پستی (۱۰ رقمی)
            </label>
            <input
              type="text"
              className="form-control"
              name="post_code"
              id="post_code"
              value={formData.post_code ?? ""}
              onChange={handleChange}
              placeholder="کد پستی"
            />
            {renderError("post_code")}
          </div>

          <div className="col-12">
            <label htmlFor="address" style={{ paddingRight: 12 }}>
              آدرس
            </label>
            <input
              type="text"
              className="form-control"
              name="address"
              id="address"
              value={formData.address ?? ""}
              onChange={handleChange}
              placeholder="آدرس"
            />
            {renderError("address")}
          </div>

          {formData.is_legal_person ? (
            <>
              <div className="col-12">
                <label htmlFor="co_name" style={{ paddingRight: 12 }}>
                  نام شرکت
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="co_name"
                  id="co_name"
                  value={formData.co_name ?? ""}
                  onChange={handleChange}
                  placeholder="نام شرکت"
                />
                {renderError("co_name")}
              </div>

              <div className="col-12">
                <label htmlFor="registration_code" style={{ paddingRight: 12 }}>
                  شماره ثبت
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="registration_code"
                  id="registration_code"
                  value={formData.registration_code ?? ""}
                  onChange={handleChange}
                  placeholder="شماره ثبت"
                />
                {renderError("registration_code")}
              </div>

              <div className="col-12">
                <label htmlFor="national_id" style={{ paddingRight: 12 }}>
                  شناسه ملی
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="national_id"
                  id="national_id"
                  value={formData.national_id ?? ""}
                  onChange={handleChange}
                  placeholder="شناسه ملی"
                />
                {renderError("national_id")}
              </div>

              <div className="col-12">
                <label htmlFor="phone" style={{ paddingRight: 12 }}>
                  تلفن ثابت
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="phone"
                  id="phone"
                  value={formData.phone ?? ""}
                  onChange={handleChange}
                  placeholder="تلفن ثابت"
                />
                {renderError("phone")}
              </div>
            </>
          ) : (
            <>
              <div className="col-12">
                <label htmlFor="first_name" style={{ paddingRight: 12 }}>
                  نام
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="first_name"
                  id="first_name"
                  value={formData.first_name ?? ""}
                  onChange={handleChange}
                  placeholder="نام"
                />
                {renderError("first_name")}
              </div>

              <div className="col-12">
                <label htmlFor="last_name" style={{ paddingRight: 12 }}>
                  نام خانوادگی
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="last_name"
                  id="last_name"
                  value={formData.last_name ?? ""}
                  onChange={handleChange}
                  placeholder="نام خانوادگی"
                />
                {renderError("last_name")}
              </div>

              <div className="col-12">
                <label htmlFor="post_code" style={{ paddingRight: 12 }}>
                  کد پستی (۱۰ رقمی)
                </label>
                <input
                  type="text"
                  className={`form-control ${errors.post_code ? "is-invalid" : ""}`}
                  name="post_code"
                  id="post_code"
                  value={formData.post_code ?? ""}
                  onChange={handleChange}
                  placeholder="کد پستی"
                />
                {errors.post_code && (
                  <div
                    className="text-danger mt-1 text-right"
                    style={{ fontSize: "0.9rem" }}
                  >
                    {errors.post_code}
                  </div>
                )}
              </div>

              <div className="col-12">
                <label htmlFor="mobile" style={{ paddingRight: 12 }}>
                  شماره موبایل
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="mobile"
                  id="mobile"
                  value={formData.mobile ?? ""}
                  onChange={handleChange}
                  placeholder="شماره موبایل"
                />
                {renderError("mobile")}
              </div>
            </>
          )}

          <div className="col-12 text-center rounded-3">
            <button
              type="submit"
              className="btn btn-primary px-5"
              disabled={loading}
            >
              {loading ? "در حال ارسال..." : "ذخیره اطلاعات"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
