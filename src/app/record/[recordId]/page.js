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
const [messageBox, setMessageBox] = useState({ text: "", type: "" });
  const [savedForms, setSavedForms] = useState([]);
  const [roadmapData, setRoadmapData] = useState(null);
  const [eligible, setEligible] = useState(null);
  const [validRoleId, setValidRoleId] = useState(null);
  const [userTests, setUserTests] = useState([]);
  const [currentRoleIndex, setCurrentRoleIndex] = useState(-1);
  const [roleFormsData, setRoleFormsData] = useState([]);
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

  const getTestsForRole = (roleId) => {
    if (!roadmapData?.test_records) return [];
    return roadmapData.test_records.filter((tr) => tr.role === roleId);
  };

  const handleSubmitRole = async (role, values) => {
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

    // اینجا فقط تست‌های مربوط به همین role گرفته میشه
    const tests = getTestsForRole(role.id);

    const payload = tests.map((test) => ({
      id: role.id,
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
        setMessageBox({
          text: "اطلاعات همه نقش‌ها با موفقیت ثبت شد!",
          type: "success",
        });
        setTimeout(() => router.push(`/roadmap?token=${recordToken}`), 1500);
      } else {
        const errorText = await res.text();
        setMessageBox({
          text: errorText || "خطا در ارسال اطلاعات!",
          type: "error",
        });
      }
    } catch (err) {
      console.error(err);
      alert("خطا در ارتباط با سرور!");
    }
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
          validationSchema={Yup.object().shape({
            roles: Yup.array().of(
              Yup.object().shape({
                name: Yup.string().required("نام اجباری است"),
                mobile: Yup.string().required("شماره موبایل اجباری است"),
                birth: Yup.date().required("تاریخ تولد اجباری است").nullable(),
                is_male: Yup.string().required("جنسیت الزامی است"),
              }),
            ),
          })}
          onSubmit={async (values) => {
            const payload = values.roles.map((roleForm) => ({
              id: roleForm.role_id,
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

              if (res.ok) {
                alert("اطلاعات همه نقش‌ها با موفقیت ثبت شد!");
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
          }}
        >
          {({ values, setFieldValue }) => (
            <Form>
              {values.roles.map((roleForm, index) => (
                <div key={roleForm.role_id} className="mb-5 p-3 border rounded">
                  <h5 className="mb-3 text-primary">
                    فرم {roadmapData.roles[index].title}
                  </h5>

                  {/* نام */}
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

                  {/* موبایل */}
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

                  {/* تاریخ تولد */}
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

                  {/* جنسیت */}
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

              {/* دکمه کلی برای همه فرم‌ها */}
              <button type="submit" className="btn btn-success w-100">
                ثبت همه اطلاعات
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
