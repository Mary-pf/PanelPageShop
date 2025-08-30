"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import DatePickerJalali from "./DatePickerJalali";
import moment from "moment-jalaali";
import { useQuiz } from "@/context/QuizContext";
import axios from "axios";

// نمایش لودینگ سراسری
const showLoader = () => {
  const loader = document.createElement("div");
  loader.id = "global-loader";
  loader.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(255,255,255,0.8); display: flex; justify-content: center; align-items: center;
    z-index: 9999;
  `;
  loader.innerHTML = `<div class="spinner-border text-primary" role="status" style="width:3rem;height:3rem;"></div>`;
  document.body.appendChild(loader);
};

const hideLoader = () => {
  const loader = document.getElementById("global-loader");
  if (loader) loader.remove();
};

// اعتبارسنجی شماره موبایل
const validateMobile = (mobile) => {
  const re = /^09\d{9}$/;
  return re.test(mobile);
};

// تبدیل اعداد فارسی به انگلیسی
const convertToEnglishDigits = (str) => {
  return str.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString());
};
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();

  const recordToken = searchParams.get("token");
  const role = searchParams.get("role");
  const quizId = params.quizId;

  const { setQuestions } = useQuiz();

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const calculateAge = (birthDateStr) => {
    const birthMoment = moment(birthDateStr, "jYYYY/jMM/jDD").format(
      "YYYY-MM-DD",
    );
    const birth = new Date(birthMoment);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return { age, birthISO: birthMoment };
  };

  const handleSubmit = async () => {
    if (!recordToken || !quizId) {
      setError("توکن آزمون یا شناسه آزمون یافت نشد.");
      return;
    }

    if (!name.trim() || !mobile.trim() || !birthDate || gender === null) {
      setError("لطفاً تمام فیلدها را پر کنید");
      return;
    }

    // موبایل همیشه به انگلیسی
    const mobileEnglish = convertToEnglishDigits(mobile);

    if (!validateMobile(mobileEnglish)) {
      setError("شماره موبایل معتبر نیست");
      return;
    }

    setError("");
    setLoading(true);

    const { age, birthISO } = calculateAge(birthDate);
    const userProfile = {
      name: name.trim(),
      mobile: mobileEnglish,
      birth: birthISO,
      is_male: gender,
      age,
      role: role ? Number(role) : null,
    };

    try {
      localStorage.setItem("quizUserProfile", JSON.stringify(userProfile));
      await axios.patch(`${API_BASE}/record/${recordToken}/`, userProfile);

      // نمایش لودینگ سراسری
      showLoader();

      router.push(
        `/quiz/${quizId}/question/1?token=${recordToken}${role ? `&role=${role}` : ""}`,
      );
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "خطا در ارسال اطلاعات.",
      );
      setLoading(false);
      hideLoader();
    }
  };

  // فقط حروف فارسی برای نام
  const handleNameChange = (e) => {
    let value = e.target.value;
    value = value.replace(/[^آ-ی\s]/g, ""); // فقط حروف فارسی و فاصله
    setName(value);
  };

  // برای موبایل: تبدیل اعداد فارسی به انگلیسی
  const handleMobileChange = (e) => {
    let value = e.target.value;
    value = convertToEnglishDigits(value);
    value = value.replace(/[^0-9]/g, ""); // فقط عدد
    setMobile(value);
  };

  return (
    <div
      className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3"
      dir="rtl"
    >
      <div
        className="card shadow-lg rounded-4 p-4 w-100 text-end"
        style={{ maxWidth: "400px", background: "#fff" }}
      >
        <h2 className="text-center mb-4 fw-bold text-primary">اطلاعات آزمون</h2>

        <div className="mb-3">
          <label className="form-label fw-semibold">نام و نام خانوادگی</label>
          <input
            type="text"
            className="form-control text-end"
            value={name}
            onChange={handleNameChange}
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">شماره موبایل</label>
          <input
            type="tel"
            className="form-control text-end"
            maxLength={11}
            value={mobile}
            onChange={handleMobileChange}
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">تاریخ تولد</label>
          <div
            style={{
              height: "44px",
              borderRadius: "8px",
              border: "2px solid #dee2e6",
              padding: 0,
            }}
          >
            <DatePickerJalali
              onChange={setBirthDate}
              inputClassName="form-control text-end border-0 px-3 py-2"
              style={{ border: "none", height: "100%" }}
              disabled={loading}
            />
          </div>
        </div>

        <div className="mt-4 mb-2">
          <label className="form-label fw-semibold">جنسیت</label>
        </div>

        <div className="mb-4 d-flex gap-2 justify-content-center">
          <button
            className={`btn rounded-4 ${gender === true ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setGender(true)}
            disabled={loading}
          >
            مرد
          </button>
          <button
            className={`btn rounded-4 ${gender === false ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setGender(false)}
            disabled={loading}
          >
            زن
          </button>
        </div>

        {error && (
          <div className="alert alert-danger text-center mb-2">{error}</div>
        )}

        <button
          className="btn btn-success w-100 py-2 d-flex justify-content-center align-items-center gap-2"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading && (
            <span
              className="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            ></span>
          )}
          {loading ? " در حال ارسال..." : "شروع آزمون"}
        </button>
      </div>
    </div>
  );
}
