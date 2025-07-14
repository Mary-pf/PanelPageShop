"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Formik, Form, Field } from "formik";
import { useRouter } from "next/navigation";
import * as Yup from "yup";
import axios from "axios";
import { Alert } from "@/utils/alerts";
import { useLoading } from "@/context/LoadingContext";
import { useUser } from "@/context/UserContext";
import "./css/stylelogin.css";

const API_BASE = "https://api.braintest.ir/v1";

const Login = () => {
  const router = useRouter();
  const { showLoader, hideLoader } = useLoading();
  const { setUser } = useUser();

  const [step, setStep] = useState(1);
  const [isFocused, setIsFocused] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [codeError, setCodeError] = useState("");

  // تبدیل اعداد فارسی و عربی به انگلیسی
  function toEnglishDigits(input) {
    if (!input) return input;
    return input
      .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
      .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));
  }

  // بررسی توکن ذخیره شده در localStorage (فقط رشته)
  useEffect(() => {
    const token = localStorage.getItem("loginToken");
    if (token) {
      // چون فقط توکن داریم، برای ریدایرکت نیاز به fetch اطلاعات داریم
      // فرض کنیم اطلاعات کاربر در UserContext بارگذاری شده یا در اینجا ریدایرکت می‌کنیم به داشبورد
      // بهتر است این منطق در UserProvider مدیریت شود.
      router.push("/dashboard");
    }
  }, []);

  const Step1Schema = Yup.object({
    phone: Yup.string()
      .required("شماره موبایل الزامی است")
      .matches(/^09\d{9}$/, "شماره موبایل باید با 09 شروع شود و 11 رقم باشد"),
  });

  const handleSendCode = async (values, actions) => {
    try {
      showLoader("در حال ارسال کد...");
      const res = await axios.get(`${API_BASE}/auth/`, {
        params: { mobile: values.phone },
      });

      if (res.status === 200) {
        setPhoneNumber(values.phone);
        setStep(2);
      } else {
        Alert("خطا", res.data.message, "error");
      }
    } catch (err) {
      Alert("خطا", err?.response?.data?.message || "خطا در ارسال کد", "error");
    } finally {
      hideLoader();
      actions.setSubmitting(false);
    }
  };

  const handleVerifyCode = async (values, actions) => {
    const englishCode = toEnglishDigits(values.code);

    if (!englishCode || englishCode.length < 5) {
      setCodeError("کد تأیید باید ۵ رقم باشد");
      actions.setSubmitting(false);
      return;
    }

    setCodeError("");

    try {
      showLoader("در حال بررسی کد...");
      const res = await axios.post(`${API_BASE}/auth/`, {
        mobile: phoneNumber,
        verification_code: englishCode,
      });

      if (res.status === 200) {
        const userData = res.data;

        // فقط توکن رو ذخیره کن (رشته ساده)
        localStorage.setItem("loginToken", userData.token);

      setUser({
        ...userData,
        token: userData.token,
      });

        // اطلاعات کاربر رو داخل کانتکست ست کن
        setUser({
  id: userData.id,
  mobile: userData.mobile,
  aliases: userData.aliases,
  new_user: userData.new_user,
  token: userData.token,  // ← اضافه کردن توکن به کانتکست
});


        // ریدایرکت بر اساس وضعیت تکمیل پروفایل
        const hasCompletedProfile = userData.new_user;
        router.push(hasCompletedProfile ? "/complete-profile" : "/dashboard");
      } else {
        Alert("خطا", res.data.message || "کد نادرست", "error");
      }
    } catch (err) {
      Alert("خطا", err?.response?.data?.message || "خطا در تأیید کد", "error");
    } finally {
      hideLoader();
      actions.setSubmitting(false);
    }
  };

  return (
    <div className="limiter">
      <div className="container-login100">
        <div className="wrap-login100">
          <div className="login100-form validate-form d-flex flex-column align-items-center justify-content-center">
            <h2 className="txt-4 mb-4">ورود / ثبت‌نام</h2>

            <Formik
              initialValues={{ phone: "", code: "" }}
              validationSchema={step === 1 ? Step1Schema : null}
              onSubmit={(values, actions) => {
                if (step === 1) {
                  handleSendCode(values, actions);
                } else {
                  handleVerifyCode(values, actions);
                }
              }}
            >
              {({ isSubmitting, values, handleChange, handleBlur }) => (
                <Form>
                  <div className="cube-wrapper position-relative mb-3">
                    <motion.div
                      className={`cube3d ${isFocused ? "focused" : ""}`}
                      style={{ transformStyle: "preserve-3d" }}
                      animate={{ rotateX: step === 2 ? 180 : 0 }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                    >
                      {/* شماره موبایل */}
                      <div className="face front">
                        <div className={`position-relative ${codeError ? "validate-input" : ""}`}>
                          <Field
                            name="phone"
                            className="form-control rounded-1"
                            placeholder="شماره موبایل"
                            onFocus={() => {
                              setIsFocused(true);
                              setCodeError("");
                            }}
                            onBlur={(e) => {
                              handleBlur(e);
                              const val = e.target.value.trim();
                              if (val.length < 11) {
                                setCodeError("شماره موبایل الزامیست!");
                              } else {
                                setCodeError("");
                              }
                            }}
                            onChange={(e) => {
                              handleChange(e);
                              if (codeError) setCodeError("");
                            }}
                          />
                          {codeError && (
                            <>
                              <span className="btn-show-pass">
                                <i className="fa fa-exclamation-circle" aria-hidden="true" />
                              </span>
                              <span className="validate-message">{codeError}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* کد تأیید */}
                      <div className="face back">
                        <div className={`position-relative ${codeError ? "validate-input" : ""}`}>
                          <Field
                            name="code"
                            className="form-control rounded-1"
                            placeholder="کد تأیید"
                            onFocus={() => {
                              setIsFocused(true);
                              setCodeError("");
                            }}
                            onBlur={(e) => {
                              handleBlur(e);
                              const val = e.target.value.trim();
                              if (val.length < 5) {
                                setCodeError("کد تأیید باید حداقل ۵ رقم باشد");
                              } else {
                                setCodeError("");
                              }
                            }}
                            onChange={(e) => {
                              handleChange(e);
                              if (codeError) setCodeError("");
                            }}
                          />
                          {codeError && (
                            <>
                              <span className="btn-show-pass">
                                <i className="fa fa-exclamation-circle" aria-hidden="true" />
                              </span>
                              <span className="validate-message">{codeError}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  <button className="login100-form-btn" type="submit" disabled={isSubmitting}>
                    {step === 1 ? "ارسال کد" : "تأیید کد"}
                  </button>
                </Form>
              )}
            </Formik>
          </div>

          <div
            className="login100-pic js-tilt"
            data-tilt
            style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
          >
            <img
              loading="lazy"
              src="/images/logo (2).png"
              alt="BrainTest Logo"
              style={{ width: "70%" }}
            />
            <p style={{ marginTop: "10px", fontWeight: "bold", color: "#333" }}>BrainTest</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
