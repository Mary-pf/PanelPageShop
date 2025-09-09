"use client";

import { useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import DatePickerJalali from "./DatePickerJalali";
import moment from "moment-jalaali";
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
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState(null);
  const [error, setError] = useState("");
  const [btnLoading, setBtnLoading] = useState(false); // لودینگ دکمه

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

    const mobileEnglish = mobile.replace(/[۰-۹]/g, (d) =>
      "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString(),
    );
    if (!/^09\d{9}$/.test(mobileEnglish)) {
      setError("شماره موبایل معتبر نیست");
      return;
    }

    setError("");
    setBtnLoading(true);
    showLoader("در حال ارسال اطلاعات..."); // لودینگ سراسری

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
      console.error(err);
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
            />
          </div>
        </div>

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
          >
            مرد
          </button>
          <button
            className={`btn rounded-4 flex-fill ${
              gender === false ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => setGender(false)}
            style={{ width: "-webkit-fill-available" }}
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
