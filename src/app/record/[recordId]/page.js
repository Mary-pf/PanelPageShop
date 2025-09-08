"use client";

import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import moment from "moment-jalaali";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import "react-multi-date-picker/styles/colors/purple.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import * as Yup from "yup";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
const LOCAL_KEY = "latest_forms";

const convertToEnglishNumbers = (str) =>
  str
    .replace(/[\u06F0-\u06F9]/g, (d) => d.charCodeAt(0) - 1776)
    .replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 1632);

export default function ProfileForm() {
  const [initialValues, setInitialValues] = useState({
    name: "",
    mobile: "",
    birth: "",
    is_male: "true",
  });
  const [loading, setLoading] = useState(false);
  const [savedForms, setSavedForms] = useState([]);
  const [roadmapData, setRoadmapData] = useState(null);
  const [messageBox, setMessageBox] = useState({ text: "", type: "" });
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const recordToken = searchParams.get("token");
  const recordId = params.recordId;

  const validationSchema = Yup.object().shape({
    name: Yup.string()
      .required("نام اجباری است")
      .matches(/^[\u0600-\u06FF\s]+$/, "نام باید فقط شامل حروف فارسی باشد"),
    mobile: Yup.string()
      .required("شماره موبایل اجباری است")
      .matches(/^09\d{9}$/, "شماره موبایل معتبر نیست")
      .test("mobile-format", "شماره موبایل معتبر نیست", (value) => {
        if (!value) return false;
        const english = convertToEnglishNumbers(value);
        return /^09\d{9}$/.test(english);
      }),
    birth: Yup.date()
      .required("تاریخ تولد اجباری است")
      .max(new Date(), "تاریخ تولد نمی‌تواند در آینده باشد")
      .nullable(),
    is_male: Yup.string().required("لطفاً جنسیت را انتخاب کنید"),
  });

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(LOCAL_KEY)) || [];
    setSavedForms(saved);

    const fetchRoadmap = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/roadmap/${recordToken || "guest"}/`,
        );
        if (!res.ok) throw new Error("خطا در دریافت اطلاعات مسیر");
        const data = await res.json();
        setRoadmapData(data.roadmap);
      } catch (err) {
        setMessageBox({
          text: "مشکلی در دریافت اطلاعات مسیر رخ داد.",
          type: "error",
        });
      }
    };

    fetchRoadmap();
  }, []);

  const saveToLocalStorage = (newData) => {
    const filtered = savedForms.filter(
      (f) => f.mobile !== newData.mobile || f.name !== newData.name,
    );
    const updated = [newData, ...filtered].slice(0, 3);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(updated));
    setSavedForms(updated);
  };

  const handleSubmit = async (values) => {
    setMessageBox({ text: "", type: "" });
    setLoading(true);

    const profileData = {
      name: values.name,
      mobile: convertToEnglishNumbers(values.mobile),
      birth: moment(values.birth).format("YYYY-MM-DD"),
      is_male: values.is_male === "true",
    };

    saveToLocalStorage(profileData);

    if (!recordToken) {
      setMessageBox({
        text: "ادامه به صورت مهمان انجام می‌شود.",
        type: "info",
      });
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/roadmap/${recordToken}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([{ id: 1, profile: profileData }]), // نمونه payload
      });

      const data = await res.json();

      if (res.ok) {
        setMessageBox({ text: "اطلاعات با موفقیت ثبت شد!", type: "success" });
        setTimeout(() => router.push(`/roadmap?token=${recordToken}`), 1500);
      } else {
        // نمایش پیام مستقیم از سرور
        const serverMessage =
          data?.message || "خطا در ارسال اطلاعات، لطفاً دوباره تلاش کنید.";
        setMessageBox({ text: serverMessage, type: "error" });
      }
    } catch (err) {
      console.error(err);
      setMessageBox({
        text: "خطا در ارتباط با سرور! لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="container mt-5 card p-5 shadow"
      dir="rtl"
      style={{
        maxWidth: "700px",
        fontFamily: "'Vazirmatn', sans-serif",
        borderRadius: "15px",
        background: "linear-gradient(to right, #ffffff, #eaf0ff)",
        boxShadow: "0 10px 25px rgba(100, 115, 255, 0.15)",
      }}
    >
      {/* باکس پیام سرور */}
      {messageBox.text && (
        <div
          className={`alert alert-${
            messageBox.type === "error"
              ? "danger"
              : messageBox.type === "success"
                ? "success"
                : "info"
          } text-center`}
        >
          {messageBox.text}
        </div>
      )}

      <h3
        className="mb-4 text-center"
        style={{ fontWeight: "700", color: "#4255ff", letterSpacing: "1.2px" }}
      >
        فرم اطلاعات پروفایل
      </h3>

      {roadmapData?.roles ? (
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue }) => (
            <Form>
              <div className="mb-3">
                <label className="form-label">نام</label>
                <Field
                  name="name"
                  className="form-control"
                  placeholder="نام خود را وارد کنید"
                />
                <ErrorMessage
                  name="name"
                  component="div"
                  className="text-danger small mt-1"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">موبایل</label>
                <Field
                  name="mobile"
                  className="form-control"
                  placeholder="۰۹۱۲..."
                />
                <ErrorMessage
                  name="mobile"
                  component="div"
                  className="text-danger small mt-1"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">تاریخ تولد</label>
                <DatePicker
                  calendar={persian}
                  locale={persian_fa}
                  value={values.birth}
                  onChange={(date) => setFieldValue("birth", date?.toDate())}
                  className="purple"
                  maxDate={new Date()}
                  inputClass="form-control"
                  placeholder="انتخاب تاریخ"
                />
                <ErrorMessage
                  name="birth"
                  component="div"
                  className="text-danger small mt-1"
                />
              </div>

              <div className="mb-3">
                <label className="form-label d-block">جنسیت</label>
                <div className="form-check form-check-inline">
                  <Field
                    type="radio"
                    name="is_male"
                    value="true"
                    className="form-check-input"
                  />
                  <label className="form-check-label">مرد</label>
                </div>
                <div className="form-check form-check-inline">
                  <Field
                    type="radio"
                    name="is_male"
                    value="false"
                    className="form-check-input"
                  />
                  <label className="form-check-label">زن</label>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-success w-100"
                disabled={loading}
              >
                {loading ? (
                  <>
                    در حال انتقال...
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                  </>
                ) : (
                  "ثبت اطلاعات"
                )}
              </button>
            </Form>
          )}
        </Formik>
      ) : (
        <div className="alert alert-info">در حال بارگذاری اطلاعات...</div>
      )}
    </div>
  );
}
