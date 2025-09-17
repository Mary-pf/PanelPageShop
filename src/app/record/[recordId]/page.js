"use client";

import { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import moment from "moment-jalaali";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import "react-multi-date-picker/styles/colors/purple.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useRouter, useSearchParams } from "next/navigation";
import * as Yup from "yup";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
const LOCAL_KEY = "latest_forms";

const convertToEnglishNumbers = (str) =>
  str
    .replace(/[\u06F0-\u06F9]/g, (d) => d.charCodeAt(0) - 1776)
    .replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 1632);

export default function ProfileForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const recordToken = searchParams.get("token");

  const [roadmapData, setRoadmapData] = useState(null);
  const [savedForms, setSavedForms] = useState([]);
  const [messageBox, setMessageBox] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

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
        if (!data.roadmap.auth_required) {
          router.push(`/roadmap?token=${recordToken}`);
          return;
        }
        setRoadmapData(data.roadmap);
      } catch (err) {
        setMessageBox({
          text: "مشکلی در دریافت اطلاعات مسیر رخ داد.",
          type: "error",
        });
      }
    };

    fetchRoadmap();
  }, [recordToken]);

  const saveToLocalStorage = (newData) => {
    const filtered = savedForms.filter(
      (f) => f.mobile !== newData.mobile || f.name !== newData.name,
    );
    const updated = [newData, ...filtered].slice(0, 3);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(updated));
    setSavedForms(updated);
  };

  const validationSchema = Yup.object().shape({
    roles: Yup.array().of(
      Yup.object().shape({
        name: Yup.string().required("نام اجباری است"),
        mobile: Yup.string()
          .required("شماره موبایل اجباری است")
          .matches(/^09\d{9}$/, "شماره موبایل معتبر نیست")
          .test("mobile-format", "شماره موبایل معتبر نیست", (value) => {
            if (!value) return false;
            const english = convertToEnglishNumbers(value);
            return /^09\d{9}$/.test(english);
          }),
        birth: Yup.date().required("تاریخ تولد اجباری است").nullable(),
        is_male: Yup.string().required("جنسیت الزامی است"),
      }),
    ),
  });

  const handleSubmit = async (values) => {
    setMessageBox({ text: "", type: "" });
    setLoading(true);

    // ذخیره در localStorage
    values.roles.forEach((roleForm) => {
      saveToLocalStorage({
        name: roleForm.name,
        mobile: convertToEnglishNumbers(roleForm.mobile),
        birth: roleForm.birth,
        is_male: roleForm.is_male === "true",
      });
    });

    const payload = values.roles.map((roleForm, index) => ({
      id: roadmapData.roles[index].id,
      profile: {
        name: roleForm.name,
        mobile: convertToEnglishNumbers(roleForm.mobile),
        birth: moment(roleForm.birth).format("YYYY-MM-DD"),
        is_male: roleForm.is_male === "true",
      },
    }));

    try {
      const res = await fetch(`${API_BASE}/roadmap/${recordToken}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setMessageBox({
          text: data.message || "اطلاعات با موفقیت ثبت شد!",
          type: "success",
        });
        setTimeout(() => router.push(`/roadmap?token=${recordToken}`), 1500);
      } else {
        setMessageBox({
          text: data.message || "خطا در ارسال اطلاعات!",
          type: "error",
        });
      }
    } catch (err) {
      console.error(err);
      setMessageBox({ text: "خطا در ارتباط با سرور!", type: "error" });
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
      }}
    >
      {messageBox.text && (
        <div
          className={`alert alert-${
            messageBox.type === "error"
              ? "danger"
              : messageBox.type === "success"
                ? "success"
                : "info"
          } text-center mb-4`}
        >
          {messageBox.text}
        </div>
      )}

      {savedForms.length > 0 && (
        <div className="mb-4">
          <h5 className="text-primary mb-2">پروفایل‌های ذخیره شده</h5>
          <div className="d-flex gap-3 flex-wrap">
            {savedForms.map((item, idx) => (
              <div
                key={idx}
                role="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="shadow-sm"
                style={{
                  minWidth: "180px",
                  background: "linear-gradient(135deg, #d9e8ff, #b3c7ff)",
                  borderRadius: "10px",
                  padding: "15px 20px",
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                <h6 style={{ marginBottom: "4px", fontWeight: "700" }}>
                  {item.name}
                </h6>
                <p
                  className="text-muted"
                  style={{ margin: 0, fontSize: "0.9rem", direction: "ltr" }}
                >
                  {item.mobile}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <h3
        className="mb-4 text-center"
        style={{ fontWeight: "700", color: "#4255ff" }}
      >
        فرم اطلاعات پروفایل
      </h3>

      {roadmapData?.roles ? (
        <Formik
          initialValues={{
            roles: roadmapData.roles.map((role) => ({
              role_id: role.id,
              name: "",
              mobile: "",
              birth: "",
              is_male: "true",
            })),
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue }) => (
            <Form>
              {values.roles.map((roleForm, index) => (
                <div key={roleForm.role_id} className="mb-4 p-3 border rounded">
                  <h5 className="mb-3 text-primary">
                    {roadmapData.roles[index].title}
                  </h5>

                  <div className="mb-3">
                    <label className="form-label">نام</label>
                    <Field
                      name={`roles.${index}.name`}
                      className="form-control"
                    />
                    <ErrorMessage
                      name={`roles.${index}.name`}
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">موبایل</label>
                    <Field
                      name={`roles.${index}.mobile`}
                      className="form-control"
                      placeholder="۰۹۱۲..."
                    />
                    <ErrorMessage
                      name={`roles.${index}.mobile`}
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">تاریخ تولد</label>
                    <DatePicker
                      calendar={persian}
                      locale={persian_fa}
                      value={roleForm.birth}
                      maxDate={new Date()}
                      onChange={(date) =>
                        setFieldValue(`roles.${index}.birth`, date?.toDate())
                      }
                      className="purple"
                      inputClass="form-control"
                      placeholder="انتخاب تاریخ"
                    />
                    <ErrorMessage
                      name={`roles.${index}.birth`}
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label d-block">جنسیت</label>
                    <div className="form-check form-check-inline">
                      <Field
                        type="radio"
                        name={`roles.${index}.is_male`}
                        value="true"
                        className="form-check-input"
                        checked={roleForm.is_male === "true"}
                      />
                      <label className="form-check-label">مرد</label>
                    </div>
                    <div className="form-check form-check-inline">
                      <Field
                        type="radio"
                        name={`roles.${index}.is_male`}
                        value="false"
                        className="form-check-input"
                        checked={roleForm.is_male === "false"}
                      />
                      <label className="form-check-label">زن</label>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="submit"
                className="btn btn-success w-100 d-flex justify-content-center align-items-center"
                disabled={loading}
              >
                {loading && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                )}
                {loading ? "در حال ارسال..." : "ثبت همه اطلاعات"}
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
