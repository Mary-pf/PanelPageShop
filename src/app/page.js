"use client";

import React, { useEffect, useState } from "react";
import { Formik, Form, Field } from "formik";
import { useRouter } from "next/navigation";
import * as Yup from "yup";
import axios from "axios";
import { Alert } from "@/utils/alerts";
import "./css/stylelogin.css";

const API_BASE = "https://api.braintest.ir/v1";

const Login = () => {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");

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
        console.error("توکن خراب بود، پاک شد");
        localStorage.removeItem("loginToken");
          router.push("/");
      }
    }
  }, []);

  const handleSendCode = async (values, actions) => {
    try {
      const res = await axios.get(`${API_BASE}/auth/`, {
        params: { mobile: values.phone },
      });
      if (res.status === 200) {
        Alert("موفق", "کد تأیید ارسال شد", "success");
        setPhoneNumber(values.phone);
        setStep(2);
      } else {
        Alert("خطا", res.data.message, "error");
      }
    } catch (err) {
      console.log("❌ خطای دقیق ارسال کد:", err?.response?.data);
      Alert("خطا", err?.response?.data?.message || "خطا در ارسال کد", "error");
    } finally {
      actions.setSubmitting(false);
    }
  };

  const handleVerifyCode = async (values, actions) => {
    try {
      const res = await axios.post(`${API_BASE}/auth/`, {
        mobile: phoneNumber,
        verification_code: values.code,
      });
  
      if (res.status === 200) {
        const userData = res.data;
        console.log("✅ داده دریافتی از سرور (login):", userData);
  
        // ذخیره کامل داده کاربر و توکن
        localStorage.setItem("loginToken", JSON.stringify(userData));
        // localStorage.setItem("loginToken", userData);
  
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
              onSubmit={(values, actions) => {
                step === 1
                  ? handleSendCode(values, actions)
                  : handleVerifyCode(values, actions);
              }}
            >
              {({ isSubmitting }) => (
                <Form>
                  <div className="cube-wrapper position-relative mb-3">
                    <div
                      className={`cube3d ${isFocused ? "focused" : ""} ${
                        step === 2 ? "rotated" : ""
                      }`}
                    >
                      {/* Front: شماره موبایل */}
                      <div className="face front">
                        <Field
                          name="phone"
                          className="form-control rounded-1"
                          placeholder="شماره موبایل"
                          onFocus={() => setIsFocused(true)}
                          onBlur={() => setIsFocused(false)}
                        />
                      </div>

                      {/* Back: کد تأیید */}
                      <div className="face back">
                        <Field
                          name="code"
                          className="form-control rounded-1"
                          placeholder="کد تأیید"
                          onFocus={() => setIsFocused(true)}
                          onBlur={() => setIsFocused(false)}
                        />
                      </div>
                    </div>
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
