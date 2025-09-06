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
import DateObject from "react-date-object";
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

  const [savedForms, setSavedForms] = useState([]);
  const [roadmapData, setRoadmapData] = useState(null);
  const [eligible, setEligible] = useState(null); // null = هنوز بررسی نشده، true/false = وضعیت eligibility
  const [validRoleId, setValidRoleId] = useState(null);
  const [userTests, setUserTests] = useState([]);
  const [currentRoleIndex, setCurrentRoleIndex] = useState(-1); // -1 = فرم پروفایل، 0,1,... = نقش‌ها
  const [roleFormsData, setRoleFormsData] = useState([]); // آرایه فرم‌های نقش‌ها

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
      .matches(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
    birth: Yup.date().required("تاریخ تولد اجباری است").nullable(),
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
        if (!res.ok) throw new Error("خطا در دریافت اطلاعات roadmap");
        const data = await res.json();
        setRoadmapData(data.roadmap);
      } catch (err) {
        console.error(err);
      }
    };

    fetchRoadmap();
  }, []);

  const getTestsForRole = (roleId) => {
    if (!roadmapData?.test_records) return [];
    return roadmapData.test_records.filter((tr) => tr.role === roleId);
  };

  useEffect(() => {
    if (eligible && validRoleId) {
      const tests = getTestsForRole(validRoleId);
      setUserTests(tests);
    } else {
      setUserTests([]);
    }
  }, [eligible, validRoleId, roadmapData]);


  const saveToLocalStorage = (newData) => {
    const filtered = savedForms.filter(
      (f) => f.mobile !== newData.mobile || f.name !== newData.name,
    );
    const updated = [newData, ...filtered].slice(0, 3);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(updated));
    setSavedForms(updated);
  };

  const [eligibilityError, setEligibilityError] = useState(""); // پیام خطای واضح

  const checkRoleEligibility = (profile) => {
    if (!roadmapData) return false;

    const birthDate =
      profile.birth instanceof Date
        ? moment(profile.birth)
        : moment(profile.birth, "YYYY-MM-DD");
    const age = moment().diff(birthDate, "years");
    const gender = profile.is_male ? 0 : 1;

    console.log("=== بررسی eligibility ===");
    console.log("Profile:", profile);
    console.log("تاریخ تولد:", birthDate.format("YYYY-MM-DD"));
    console.log("محاسبه سن:", age, "جنسیت:", gender);

    const validRole = roadmapData.roles.find((role) => {
      const minAgeOk = role.min_age != null ? age >= role.min_age : true;
      const maxAgeOk = role.max_age != null ? age <= role.max_age : true;
      const genderOk = role.gender != null ? role.gender === gender : true;

      if (!minAgeOk)
        setEligibilityError(
          `سن شما کمتر از حداقل مورد نیاز (${role.min_age}) است.`,
        );
      else if (!maxAgeOk)
        setEligibilityError(
          `سن شما بیشتر از حداکثر مجاز (${role.max_age}) است.`,
        );
      else if (!genderOk)
        setEligibilityError(`جنسیت شما با این مسیر مطابقت ندارد.`);

      return minAgeOk && maxAgeOk && genderOk;
    });

    if (validRole) {
      setValidRoleId(validRole.id);
      setEligibilityError(""); // خطا پاک شود
    } else if (!validRole && !eligibilityError) {
      setEligibilityError("شما شرایط شرکت در این مسیر را ندارید.");
    }

    return !!validRole;
  };


  useEffect(() => {
    if (initialValues.birth && roadmapData) {
      const profile = {
        ...initialValues,
        is_male: initialValues.is_male === "true",
      };
      const result = checkRoleEligibility(profile);
      setEligible(result);
    } else {
      setEligible(null);
    }
  }, [initialValues, roadmapData]);

  const handleSubmit = async (values) => {
    const profileData = {
      name: values.name,
      mobile: convertToEnglishNumbers(values.mobile),
      birth: moment(values.birth).format("YYYY-MM-DD"),
      is_male: values.is_male === "true",
    };

    

    saveToLocalStorage(profileData);

    if (!checkRoleEligibility(profileData)) {
      alert("شما شرایط شرکت در این مسیر را ندارید.");
      return;
    }

    if (!recordToken) {
      alert("توکن یافت نشد، ادامه به صورت guest");
      router.push("/roadmap?token=guest");
      return;
    }

    const payload = userTests.map((test) => ({
      id: test.role,
      profile: profileData,
      test_token: test.token,
    }));

    try {
      const res = await fetch(`${API_BASE}/roadmap/${recordToken}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("اطلاعات ثبت شد، در حال انتقال به صفحه بعد هستید!");
        router.push(`/roadmap?token=${recordToken}`);
      } else {
        const errorText = await res.text();
        console.error("Server error:", errorText);
        alert("خطا در ارسال اطلاعات: " + errorText);
      }
    } catch (err) {
      console.error(err);
      alert("خطا در ارتباط با سرور!");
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
      {savedForms.length > 0 && (
        <div className="mb-5">
          <h5
            className="text-primary mb-3"
            style={{ fontWeight: "700", fontSize: "1.3rem" }}
          >
            پروفایل‌های ذخیره شده
          </h5>
          <div className="d-flex gap-3 flex-wrap">
            {savedForms.map((item, index) => (
              <div
                key={index}
                role="button"
                onClick={() => {
                  setInitialValues({
                    ...item,
                    is_male: item.is_male ? "true" : "false",
                    birth: item.birth ? moment(item.birth).toDate() : "",
                  });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="shadow-sm"
                style={{
                  minWidth: "180px",
                  background: "linear-gradient(135deg, #d9e8ff, #b3c7ff)",
                  borderRadius: "10px",
                  padding: "15px 20px",
                  cursor: "pointer",
                  userSelect: "none",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.05)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 24px rgba(0,0,0,0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0,0,0,0.1)";
                }}
              >
                <h6
                  style={{
                    marginBottom: "6px",
                    color: "#2c3e50",
                    fontWeight: "700",
                  }}
                >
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

      <hr
        style={{
          boxShadow: "10px 4px 6px rgba(19, 18, 18, 0.3)",
          height: "1px",
        }}
      />

      <h3
        className="mb-4 text-center"
        style={{ fontWeight: "700", color: "#4255ff", letterSpacing: "1.2px" }}
      >
        فرم اطلاعات پروفایل
      </h3>

      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ setFieldValue, values }) => (
          <Form>
            {/* نام */}
            <div className="mb-4">
              <label className="form-label">نام</label>
              <Field
                name="name"
                className="form-control shadow-sm"
                placeholder="مثلاً علیرضا"
                onChange={(e) => {
                  const persianOnly = e.target.value.replace(
                    /[^\u0600-\u06FF\s]/g,
                    "",
                  );
                  setFieldValue("name", persianOnly);
                  setInitialValues({ ...values, name: persianOnly });
                }}
              />
              <ErrorMessage
                name="name"
                component="div"
                className="text-danger mt-1 small"
              />
            </div>

            {/* موبایل */}
            <div className="mb-4">
              <label className="form-label">شماره موبایل</label>
              <Field
                name="mobile"
                className="form-control shadow-sm"
                placeholder="مثلاً ۰۹۱۲..."
                onChange={(e) => {
                  let value = e.target.value.replace(/[^\d\u06F0-\u06F9]/g, "");
                  value = convertToEnglishNumbers(value);
                  setFieldValue("mobile", value);
                  setInitialValues({ ...values, mobile: value });
                }}
              />
              <ErrorMessage
                name="mobile"
                component="div"
                className="text-danger mt-1 small"
              />
            </div>

            {/* تولد */}
            <div className="mb-4">
              <label
                htmlFor="birth"
                className="form-label"
                style={{
                  fontWeight: "600",
                  color: "#35478c",
                  fontSize: "1rem",
                  display: "block",
                }}
              >
                تاریخ تولد
              </label>
              <DatePicker
                id="birth"
                calendar={persian}
                locale={persian_fa}
                calendarPosition="bottom-right"
                value={values.birth}
                onChange={(date) => {
                  setFieldValue("birth", date?.toDate());
                  setInitialValues({ ...values, birth: date?.toDate() });
                }}
                className="purple shadow-sm"
                inputClass="form-control"
                placeholder="انتخاب تاریخ"
                maxDate={new DateObject({ calendar: persian })}
              />
              <ErrorMessage
                name="birth"
                component="div"
                className="text-danger mt-1 small"
              />
            </div>

            {/* جنسیت */}
            <div className="mb-4">
              <label
                className="form-label d-block"
                style={{
                  fontWeight: "600",
                  color: "#35478c",
                  fontSize: "1rem",
                }}
              >
                جنسیت
              </label>
              <div className="form-check form-check-inline">
                <Field
                  type="radio"
                  name="is_male"
                  value="true"
                  className="form-check-input"
                  checked={values.is_male === "true"}
                />
                <label className="form-check-label">مرد</label>
              </div>
              <div className="form-check form-check-inline">
                <Field
                  type="radio"
                  name="is_male"
                  value="false"
                  className="form-check-input"
                  checked={values.is_male === "false"}
                />
                <label className="form-check-label">زن</label>
              </div>
            </div>

            {/* پیام eligibility */}
            {eligibilityError && (
              <div className="alert alert-danger">{eligibilityError}</div>
            )}
            {eligible === true && !eligibilityError && (
              <div className="alert alert-success">
                شما می‌توانید ادامه دهید.
              </div>
            )}
            {eligible === null && (
              <div className="alert alert-warning">در حال بررسی شرایط...</div>
            )}

            {/* دکمه submit */}
            <button
              type="submit"
              className="btn btn-gradient w-100 mt-4"
              disabled={eligible === false || eligible === null}
              style={{
                background:
                  "linear-gradient(90deg, rgba(66,85,255,1) 0%, rgba(100,115,255,1) 100%)",
                border: "none",
                fontWeight: "700",
                fontSize: "1.1rem",
                padding: "12px 0",
                borderRadius: "12px",
                boxShadow: "0 6px 15px rgba(66,85,255,0.5)",
                color: "white",
                transition: "background 0.3s ease",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  "linear-gradient(90deg, #4255ff, #6073ff)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  "linear-gradient(90deg, rgba(66,85,255,1) 0%, rgba(100,115,255,1) 100%)")
              }
            >
              ثبت اطلاعات
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
}
