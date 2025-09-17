"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import moment from "moment-jalaali";

// --- تغییرات مربوط به DatePicker جدید ---
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import "react-multi-date-picker/styles/colors/purple.css"; // استایل بنفش
// ----------------------------------------

import { useQuiz } from "@/context/QuizContext";
import axios from "axios";
import { useLoading } from "@/context/LoadingContext"; // کانتکست لودینگ

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();

  const recordToken = searchParams.get("token");
  const role = searchParams.get("role");
  const quizId = params.quizId;

  const { setQuestions } = useQuiz();
  const { showLoader, hideLoader } = useLoading();

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [birthDate, setBirthDate] = useState(null); // تغییر مقدار اولیه به null
  const [gender, setGender] = useState(null);
  const [error, setError] = useState("");
  const [btnLoading, setBtnLoading] = useState(false); // لودینگ دکمه

  /**
   * محاسبه سن و استخراج تاریخ تولد به فرمت ISO از آبجکت DatePicker
   * @param {import('react-date-object').DateObject | null} dateObject
   */
  const calculateAge = (dateObject) => {
    if (!dateObject) return { age: null, birthISO: null };

    // تبدیل آبجکت تاریخ به Date استاندارد جاوااسکریپت
    const birth = dateObject.toDate();
    const today = new Date();

    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();

    // اگر ماه تولد هنوز نرسیده یا در ماه تولد هستیم ولی روزش نرسیده
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    // فرمت مناسب برای ارسال به API (YYYY-MM-DD)
    const birthISO = moment(birth).format("YYYY-MM-DD");

    return { age, birthISO };
  };

  const handleSubmit = async () => {
    if (!recordToken || !quizId) {
      setError("توکن آزمون یا شناسه آزمون یافت نشد.");
      return;
    }

    // بررسی فیلدهای الزامی
    if (!name.trim() || !mobile.trim() || !birthDate || gender === null) {
      setError("لطفاً تمام فیلدها را پر کنید");
      return;
    }

    const mobileEnglish = mobile.replace(/[۰-۹]/g, (d) =>
      "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString(),
    );
    if (!/^09\d{9}$/.test(mobileEnglish)) {
      setError("شماره موبایل معتبر نیست");
      return;
    }

    setError("");
    setBtnLoading(true);
    showLoader("در حال ارسال اطلاعات...");

    // محاسبه سن و دریافت تاریخ میلادی از طریق تابع جدید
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

      router.push(
        `/quiz/${quizId}/question/1?token=${recordToken}${role ? `&role=${role}` : ""}`,
      );
    } catch (err) {
      console.error("Error submitting profile:", err);
      setError(
        err.response?.data?.message || err.message || "خطا در ارسال اطلاعات.",
      );
    } finally {
      setBtnLoading(false);
      hideLoader();
    }
  };

  const handleNameChange = (e) => {
    setName(e.target.value.replace(/[^آ-ی\s]/g, ""));
  };

  const handleMobileChange = (e) => {
    let value = e.target.value.replace(/[۰-۹]/g, (d) =>
      "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString(),
    );
    value = value.replace(/[^0-9]/g, "");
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
            placeholder="مثال: علی احمدی"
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
            placeholder="۰۹۱۲..."
          />
        </div>

        {/* --- DatePicker جدید --- */}
        <div className="mb-3">
          <label className="form-label fw-semibold">تاریخ تولد</label>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            value={birthDate}
            onChange={setBirthDate}
            maxDate={new Date()} // جلوگیری از انتخاب تاریخ آینده
            className="purple" // استایل بنفش
            inputClass="form-control text-end py-2"
            placeholder="انتخاب تاریخ"
            containerStyle={{ width: "100%" }}
          />
        </div>
        {/* ----------------------- */}

        <div className="mt-4 mb-2">
          <label className="form-label fw-semibold">جنسیت</label>
        </div>

        <div className="mb-4 d-flex gap-2 justify-content-center w-100">
          <button
            className={`btn rounded-4 flex-fill ${
              gender === true ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => setGender(true)}
            style={{ width: "-webkit-fill-available" }}
            type="button"
          >
            مرد
          </button>
          <button
            className={`btn rounded-4 flex-fill ${
              gender === false ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => setGender(false)}
            style={{ width: "-webkit-fill-available" }}
            type="button"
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
          disabled={btnLoading}
        >
          {btnLoading && (
            <span
              className="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            ></span>
          )}
          {btnLoading ? " در حال ارسال..." : "شروع آزمون"}
        </button>
      </div>
    </div>
  );
}
