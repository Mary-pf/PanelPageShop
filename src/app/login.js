"use client";

import React, { useState } from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import AuthFormikControl from "@/components/authForm/AuthFormikControl";
import { useRouter } from "next/navigation";
import { Alert } from "@/utils/alerts";
import axios from "axios";
import "./css/stylelogin.css";

const API_BASE = "https://api.braintest.ir/v1";

const Login = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = async (values, { setSubmitting }) => {
    // setLoading(true);
    // setTimeout(() => {
    //   if (step === 1) {
    //     setStep(2); // چرخش مکعب
    //   } else {
    //     // شبیه‌سازی لاگین موفق
    //     localStorage.setItem("token", "fake_token_test");
    //     const user = { hasCompletedProfile: false };
    //     if (user.hasCompletedProfile) {
    //       window.location.href = "/dashboard";
    //     } else {
    //       window.location.href = "/complete-profile";
    //     }
    //   }
    //   setSubmitting(false);
    //   setLoading(false);
    // }, 1000);
  };

  return (
    <div className="limiter">
      <div className="container-login100">
        <div className="wrap-login100">
          <div className="login100-form validate-form d-flex flex-column align-items-center justify-content-center">
            <h2 className="txt-4 mb-4">ورود / ثبت‌نام</h2>
            <Formik
              initialValues={{ phone: "", otp: "" }}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting }) => (
                <Form>
                  <div className="cube-wrapper position-relative mb-3">
                    <div
                      className={`cube3d ${isFocused ? "focused" : ""} ${step === 2 ? "rotated" : ""}`}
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
                          name="otp"
                          className="form-control rounded-1"
                          placeholder="کد تأیید"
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
            <img  loading="lazy"
              src="/assets/Images/logo (2).png"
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
