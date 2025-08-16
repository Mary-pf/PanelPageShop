"use client";

import React, { useEffect, useRef, useState } from "react";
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
  const [checkingToken, setCheckingToken] = useState(true);
  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [codeError, setCodeError] = useState("");

  const codeInputsRef = useRef([]);

  const toEnglishDigits = (input) => {
    if (!input) return input;
    return input
      .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
      .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));
  };

  useEffect(() => {
    const token = localStorage.getItem("loginToken");
    if (token) {
      showLoader("در حال انتقال به داشبورد ...");
      router.replace("/dashboard");
    } else {
      setCheckingToken(false);
    }
  }, [router, showLoader]);

  useEffect(() => {
    if (checkingToken) showLoader("لطفا صبر کنید ... !");
    else hideLoader();
  }, [checkingToken, showLoader, hideLoader]);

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
        timeout: 100000,
      });

      if (res.status === 200) {
        setPhoneNumber(englishPhone);
        setStep(2);
        setTimeout(() => codeInputsRef.current[0]?.focus(), 100);
      } else {
        Alert("خطا", res.data.message || "ارسال کد با خطا مواجه شد", "error");
      }
    } catch (err) {
      Alert(
        "خطا",
        err?.response?.data?.message ||
          "درخواست شما بیش از حد مجاز بوده است کمی بعد دوباره تلاش کنید",
        "error"
      );
    } finally {
      hideLoader();
      actions.setSubmitting(false);
    }
  };

  const handleVerifyCode = async (values, actions) => {
    const englishCode = values.code.map(toEnglishDigits).join("");

    if (englishCode.length !== 5) {
      setCodeError("کد تأیید باید ۵ رقم باشد");
      actions.setSubmitting(false);
      return;
    }

    setCodeError("");
    actions.setSubmitting(true);
    setTimeout(() => showLoader("در حال ورود ..."), 0);

    try {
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
        showLoader("در حال انتقال به داشبورد ...");
        await new Promise((resolve) => setTimeout(resolve, 1000));

        router.push(hasCompletedProfile ? "/complete-profile" : "/dashboard");
      } else {
        Alert("خطا", res.data.message || "کد نادرست", "error");
      }
    } catch (err) {
      Alert("خطا", err?.response?.data?.message || "خطا در تأیید کد", "error");
    } finally {
      actions.setSubmitting(false);
      hideLoader();
    }
  };

  const handleCodeInputChange = (e, index, values, setFieldValue) => {
    const val = toEnglishDigits(e.target.value).replace(/\D/g, "");
    setFieldValue(`code[${index}]`, val);

    if (val && index < 4) codeInputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (e, index, values, setFieldValue) => {
    if (e.key === "Backspace" && !values.code[index] && index > 0) {
      codeInputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="limiter">
      {!checkingToken && (
        <div className="container-login100">
          <div className="row g-0" style={{ minHeight: "90vh", position: "relative" }}>
            <div className="col-lg-6 d-flex align-items-center justify-content-center bg-light rounded-3 position-relative">
              <div className="login100-form-wrapper w-100 p-4">
                <h2 className="txt-4 mb-4 text-center">ورود / ثبت‌نام</h2>
                <Formik
                  initialValues={{ phone: "", code: ["", "", "", "", ""] }}
                  validationSchema={step === 1 ? Step1Schema : null}
                  onSubmit={(values, actions) => {
                    if (step === 1) handleSendCode(values, actions);
                    else handleVerifyCode(values, actions);
                  }}
                >
                  {({ isSubmitting, values, setFieldValue }) => (
                    <Form className="text-center">
                      {step === 1 && (
                        <div className="mb-3">
                          <Field
                            name="phone"
                            className="form-control rounded-1 mx-auto"
                            style={{ maxWidth: "300px" }}
                            placeholder="شماره موبایل"
                            onChange={(e) => {
                              e.target.value = toEnglishDigits(e.target.value);
                              setFieldValue("phone", e.target.value);
                            }}
                          />
                        </div>
                      )}

  {step === 2 && (
  <div className="mb-3 d-flex justify-content-center">
    <input
      type="text"
      name="code"
      maxLength={5}
      value={values.code.join("")}
      onChange={(e) => {
        // ورودی همونطور که هست نمایش داده میشه (فارسی یا انگلیسی)
        setFieldValue("code", e.target.value.split(""));
      }}
      className="form-control text-center"
      style={{
        maxWidth: "200px",
        fontSize: "1.2rem",
        fontWeight: "bold",
        border: "1px solid #ccc",
        borderRadius: "6px",
        letterSpacing: "8px",
      }}
      placeholder="کد تایید"
    />
  </div>
)}

                      {codeError && <div className="text-danger mb-2">{codeError}</div>}

                      <button
                        type="submit"
                        className="btn btn-primary w-75 mx-auto"
                        disabled={isSubmitting}
                        style={{ maxWidth: "300px", width: "100%" }}
                      >
                        {step === 1 ? "ارسال کد" : "تأیید کد"}
                      </button>
                    </Form>
                  )}
                </Formik>
              </div>
            </div>

            <div
              className="col-lg-6 d-flex flex-column align-items-center justify-content-center"
              style={{ backgroundColor: "#2c3e50", color: "#fff", padding: "20px 40px" }}
            >
              <img
                src="/images/inverted_logo.png"
                alt="BrainTest Logo"
                className="img-fluid"
                style={{ maxWidth: "60%" }}
              />
              <p className="mt-3 fw-bold">BrainTest</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
