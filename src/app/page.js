"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { useRouter } from "next/navigation";
import * as Yup from "yup";
import axios from "axios";
import { Alert } from "@/utils/alerts";
import { AiOutlineExclamationCircle } from "react-icons/ai";
import "./css/stylelogin.css";

const API_BASE = "https://api.braintest.ir/v1";

const Login = () => {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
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

  useEffect(() => {
    const stored = localStorage.getItem("loginToken");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const hasProfile = parsed.new_user;
        if (hasProfile) {
          router.push("/dashboard");
        } else {
          router.push("/complete-profile");
        }
      } catch {
        console.error("توکن پاک شد");
        localStorage.removeItem("loginToken");
        router.push("/");
      }
    }
  }, []);


  const Step1Schema = Yup.object({
    phone: Yup.string()
      .required("شماره موبایل الزامی است")
      .matches(/^09\d{9}$/, "شماره موبایل باید با 09 شروع شود و 11 رقم باشد"),
  });


  const handleSendCode = async (values, actions) => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/auth/`, {
        params: { mobile: values.phone },
        timeout:100000
      });
      if (res.status === 200) {
        setPhoneNumber(values.phone);
        setStep(2);
      } else {
        Alert("خطا", res.data.message, "error");
      }
    } catch (err) {
      console.log("❌ خطای دقیق ارسال کد:", err?.response?.data);
      Alert("خطا", err?.response?.data?.message || "خطا در ارسال کد", "error");
    } finally {
      setLoading(false);
      actions.setSubmitting(false);
    }
  };

  const handleVerifyCode = async (values, actions) => {
    const englishCode = toEnglishDigits(values.code);

    // اعتبارسنجی دستی کد قبل از ارسال
    if (!englishCode || englishCode.length < 5) {
      setCodeError("کد تأیید باید ۵ رقم باشد");
      actions.setSubmitting(false);
      return; // ارسال نشه به سرور
    }

    setCodeError(""); // پاک کردن خطا اگر درست بود

    try {
      setLoading(true);

      const res = await axios.post(`${API_BASE}/auth/`, {
        mobile: phoneNumber,
        verification_code: englishCode,
      });

      if (res.status === 200) {
        const userData = res.data;
        console.log("✅ داده دریافتی از سرور (login):", userData);
  
        // ذخیره کامل داده کاربر و توکن
        //localStorage.setItem("loginToken", JSON.stringify(userData));
        localStorage.setItem("loginToken", userData.token);
  
        // چک پروفایل کامل شده
        const hasCompletedProfile = userData.new_user;
        console.log(hasCompletedProfile);

        if (hasCompletedProfile) {
          router.push("/complete-profile");
        } else {
          router.push("/dashboard");
        }
      } else {
        Alert("خطا", res.data.message || "کد نادرست", "error");
      }
    } catch (err) {
      console.log("❌ خطای تایید:", err?.response?.data);
      Alert("خطا", err?.response?.data?.message || "خطا در تأیید کد", "error");
    } finally {
      setLoading(false);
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
                      {/* Front */}
                      <div className="face front">
                      <div className={`position-relative ${codeError ? "validate-input" : ""}`} >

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

                      {/* Back */}
                      <div className="face back">
                        {/* پشت کارت - کد تایید */}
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


                        {/* {codeError && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-danger mt-1"
                          >
                            {codeError}
                          </motion.div>
                        )} */}
                      </div>
                    </motion.div>
                  </div>

                  <button
                    className="login100-form-btn"
                    type="submit"
                    disabled={isSubmitting || loading}
                  >
                    {loading
                      ? step === 1
                        ? "در حال ارسال..."
                        : "در حال بررسی..."
                      : step === 1
                      ? "ارسال کد"
                      : "تأیید کد"}
                  </button>
                </Form>
              )}
            </Formik>
          </div>

          <div
            className="login100-pic js-tilt"
            data-tilt
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <img
              loading="lazy"
              src="/images/logo (2).png"
              alt="IMG"
              style={{ width: "70%" }}
            />
            <p
              style={{
                marginTop: "10px",
                fontWeight: "bold",
                color: "#333",
              }}
            >
              BrainTest
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
