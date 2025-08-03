"use client";

"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Formik, Form, Field } from "formik";
import { useRouter } from "next/navigation";
import * as Yup from "yup";
import axios from 'axios'; // ✅ استفاده مستقیم از axios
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
  const toEnglishDigits = (input) => {
    if (!input) return input;
    return input
      .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
      .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));
  };

  // بررسی توکن ذخیره شده در localStorage
  useEffect(() => {
    const token = localStorage.getItem("loginToken");
    if (token) {
      router.push("/dashboard");
    }
  }, []);

  useEffect(() => {
    hideLoader();
  }, []);

  const Step1Schema = Yup.object({
    phone: Yup.string()
      .required("شماره موبایل الزامی است")
      .matches(/^09\d{9}$/, "شماره موبایل باید با 09 شروع شود و 11 رقم باشد"),
  });

  const handleSendCode = async (values, actions) => {
    try {
      showLoader("در حال ارسال کد...");
      const englishPhone = toEnglishDigits(values.phone);

      const res = await axios.get(`${API_BASE}/auth/`, {
        params: { mobile: englishPhone },         
        timeout:100000
      });

      if (res.status === 200) {
        setPhoneNumber(englishPhone);
        setStep(2);
      } else {
        Alert("خطا", res.data.message || "ارسال کد با خطا مواجه شد", "error");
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
        localStorage.setItem("loginToken", userData.token);

        setUser({
          id: userData.id,
          mobile: userData.mobile,
          aliases: userData.aliases,
          new_user: userData.new_user,
          token: userData.token,
        });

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
      {/* موج عمودی در سمت چپ */}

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
                              const english = toEnglishDigits(e.target.value);
                              e.target.value = english;
                              handleChange(e);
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
                              const english = toEnglishDigits(e.target.value);
                              e.target.value = english;
                              handleChange(e);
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
            style={{ display: "flex", flexDirection: "column", alignItems: "center", backgroundColor:"#2c3e50" }}
          >
            <svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 1440 320"
  className="vertical-wave-left"
>
  <path
    fill="#2c3e50"
    fillOpacity="1"
    d="M0,160L34.3,154.7C68.6,149,137,139,206,160C274.3,181,343,235,411,218.7C480,203,549,117,617,112C685.7,107,754,181,823,202.7C891.4,224,960,192,1029,192C1097.1,192,1166,224,1234,245.3C1302.9,267,1371,277,1406,282.7L1440,288L1440,0L1405.7,0C1371.4,0,1303,0,1234,0C1165.7,0,1097,0,1029,0C960,0,891,0,823,0C754.3,0,686,0,617,0C548.6,0,480,0,411,0C342.9,0,274,0,206,0C137.1,0,69,0,34,0L0,0Z"
  />
</svg>
            <img
              src="/images/inverted_logo.png"
              loading="lazy"
              alt="BrainTest Logo"
              style={{ width: "70%", zIndex:"1000" }}
            />
            <p style={{ marginTop: "10px", fontWeight: "bold", color: "#fff" }}>BrainTest</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;


