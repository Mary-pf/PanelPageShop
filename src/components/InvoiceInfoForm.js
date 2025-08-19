
// -----------------------------------------------------------------------------
// File: components/InvoiceInfoForm.jsx
"use client";

import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.rtl.min.css";

const API = "https://api.braintest.ir/v1/pay/invoice"; // بدون اسلش انتهایی

export default function InvoiceInfoForm({ formData, setFormData, onSaved }) {
  const [loading, setLoading] = useState(false);

  // مدیریت تغییرات فرم
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("loginToken");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await axios.post(API, formData, { headers });
      console.log("invoice save raw response:", res?.status, res?.data);

      const returned = res.data?.data?.official_information ?? res.data?.data ?? res.data ?? null;

      alert("✅ اطلاعات با موفقیت ثبت شد.");

      if (typeof onSaved === "function") onSaved(returned);
    } catch (err) {
      console.error("❌ خطا در ارسال:", err);
      alert("❌ خطا در ارسال اطلاعات.");
    } finally {
      setLoading(false);
    }
  };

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
                onChange={() => setFormData((prev) => ({ ...prev, is_legal_person: true }))}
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
                onChange={() => setFormData((prev) => ({ ...prev, is_legal_person: false }))}
              />
              شخص حقیقی
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="row g-3" style={{ maxWidth: 400, margin: "0 auto" }}>
          <div className="col-12">
            <label htmlFor="city" style={{ paddingRight: 12 }}>شهر</label>
            <input
              type="text"
              className="form-control"
              name="city"
              id="city"
              value={formData.city ?? ""}
              onChange={handleChange}
              required
              placeholder="شهر"
              style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
            />
          </div>

          <div className="col-12">
            <label htmlFor="post_code" style={{ paddingRight: 12 }}>کد پستی (۱۰ رقمی)</label>
            <input
              type="text"
              className="form-control"
              name="post_code"
              id="post_code"
              value={formData.post_code ?? ""}
              onChange={handleChange}
              pattern="\\d{10}"
              required
              placeholder="کد پستی"
              style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
            />
          </div>

          <div className="col-12">
            <label htmlFor="address" style={{ paddingRight: 12 }}>آدرس</label>
            <input
              type="text"
              className="form-control"
              name="address"
              id="address"
              value={formData.address ?? ""}
              onChange={handleChange}
              required
              placeholder="آدرس"
              style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
            />
          </div>

          {formData.is_legal_person ? (
            <>
              <div className="col-12">
                <label htmlFor="co_name" style={{ paddingRight: 12 }}>نام شرکت</label>
                <input
                  type="text"
                  className="form-control"
                  name="co_name"
                  id="co_name"
                  value={formData.co_name ?? ""}
                  onChange={handleChange}
                  required
                  placeholder="نام شرکت"
                  style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
                />
              </div>

              <div className="col-12">
                <label htmlFor="registration_code" style={{ paddingRight: 12 }}>شماره ثبت</label>
                <input
                  type="text"
                  className="form-control"
                  name="registration_code"
                  id="registration_code"
                  value={formData.registration_code ?? ""}
                  onChange={handleChange}
                  maxLength="20"
                  required
                  placeholder="شماره ثبت"
                  style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
                />
              </div>

              <div className="col-12">
                <label htmlFor="national_id" style={{ paddingRight: 12 }}>شناسه ملی</label>
                <input
                  type="text"
                  className="form-control"
                  name="national_id"
                  id="national_id"
                  value={formData.national_id ?? ""}
                  onChange={handleChange}
                  pattern="\\d{11}"
                  required
                  placeholder="شناسه ملی"
                  style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
                />
              </div>

              <div className="col-12">
                <label htmlFor="phone" style={{ paddingRight: 12 }}>تلفن ثابت</label>
                <input
                  type="text"
                  className="form-control"
                  name="phone"
                  id="phone"
                  value={formData.phone ?? ""}
                  onChange={handleChange}
                  pattern="\\d{11,12}"
                  required
                  placeholder="تلفن ثابت"
                  style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="col-12">
                <label htmlFor="first_name" style={{ paddingRight: 12 }}>نام</label>
                <input
                  type="text"
                  className="form-control"
                  name="first_name"
                  id="first_name"
                  value={formData.first_name ?? ""}
                  onChange={handleChange}
                  required
                  placeholder="نام"
                  style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
                />
              </div>

              <div className="col-12">
                <label htmlFor="last_name" style={{ paddingRight: 12 }}>نام خانوادگی</label>
                <input
                  type="text"
                  className="form-control"
                  name="last_name"
                  id="last_name"
                  value={formData.last_name ?? ""}
                  onChange={handleChange}
                  required
                  placeholder="نام خانوادگی"
                  style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
                />
              </div>

              <div className="col-12">
                <label htmlFor="national_code" style={{ paddingRight: 12 }}>کد ملی</label>
                <input
                  type="text"
                  className="form-control"
                  name="national_code"
                  id="national_code"
                  value={formData.national_code ?? ""}
                  onChange={handleChange}
                  pattern="\\d{10}"
                  required
                  placeholder="کد ملی"
                  style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
                />
              </div>

              <div className="col-12">
                <label htmlFor="mobile" style={{ paddingRight: 12 }}>شماره موبایل</label>
                <input
                  type="text"
                  className="form-control"
                  name="mobile"
                  id="mobile"
                  value={formData.mobile ?? ""}
                  onChange={handleChange}
                  pattern="09\\d{9}"
                  required
                  placeholder="شماره موبایل"
                  style={{ height: "3.5rem", fontSize: "1.1rem", padding: "1rem" }}
                />
              </div>
            </>
          )}

          <div className="col-12 text-center rounded-3">
            <button type="submit" className="btn btn-primary px-5" disabled={loading}>
              {loading ? "در حال ارسال..." : "ذخیره اطلاعات"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}