"use client";

import React, { useEffect, useState } from "react";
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

  const [codeError, setCodeError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");

  const toEnglishDigits = (input) => {
    if (!input) return input;
    return input
      .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
      .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));
  };

  useEffect(() => {
    const token = localStorage.getItem("loginToken");
    if (token) {
      router.replace("/dashboard");
    } else {
      setCheckingToken(false);
    }
  }, [router]);

  useEffect(() => {
    if (checkingToken) {
      showLoader("لطفا صبر کنید ... !");
    } else {
      hideLoader();
    }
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
      {!checkingToken && (
        <div className="container-login100">
          <div className="row g-0" style={{ minHeight: "90vh", position: "relative" }}>
            
            {/* ستون فرم */}
            <div className="col-lg-6 d-flex align-items-center justify-content-center bg-light rounded-3 position-relative">
              <div className="login100-form-wrapper w-100 p-4">
                <h2 className="txt-4 mb-4 text-center">ورود / ثبت‌نام</h2>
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
                  {({ isSubmitting, handleChange, handleBlur }) => (
                    <Form>
                      {step === 1 && (
                        <div className="mb-3">
                          <Field
                            name="phone"
                            className="form-control rounded-1 mx-auto"
                            style={{ maxWidth: "300px" }}
                            placeholder="شماره موبایل"
                            onBlur={(e) => {
                              handleBlur(e);
                              const val = e.target.value.trim();
                              if (val.length < 11) setCodeError("شماره موبایل الزامیست!");
                              else setCodeError("");
                            }}
                            onChange={(e) => {
                              const english = toEnglishDigits(e.target.value);
                              e.target.value = english;
                              handleChange(e);
                            }}
                          />
                          {codeError && (
                            <div
                              className="text-danger text-center mx-auto mt-1"
                              style={{ maxWidth: "300px" }}
                            >
                              {codeError}
                            </div>
                          )}
                        </div>
                      )}

                      {step === 2 && (
                        <>
                          {/* شماره موبایل */}
                          <div className="mb-3">
                            <Field
                              name="phone"
                              className="form-control rounded-1 mx-auto"
                              style={{ maxWidth: "300px" }}
                              placeholder="شماره موبایل"
                              onBlur={(e) => {
                                handleBlur(e);
                                const val = e.target.value.trim();
                                if (val.length < 11) setPhoneError("شماره موبایل الزامیست!");
                                else setPhoneError("");
                              }}
                              onChange={(e) => {
                                const english = toEnglishDigits(e.target.value);
                                e.target.value = english;
                                handleChange(e);
                              }}
                            />
                            {phoneError && (
                              <div
                                className="text-danger text-center mx-auto mt-1"
                                style={{ maxWidth: "300px" }}
                              >
                                {phoneError}
                              </div>
                            )}
                          </div>

                          {/* کد تأیید */}
                          <div className="mb-3">
                            <Field
                              name="code"
                              className="form-control rounded-1 mx-auto"
                              style={{ maxWidth: "300px" }}
                              placeholder="کد تأیید"
                              onBlur={(e) => {
                                handleBlur(e);
                                const val = e.target.value.trim();
                                if (val.length < 5)
                                  setCodeError("کد تأیید باید حداقل ۵ رقم باشد");
                                else setCodeError("");
                              }}
                              onChange={(e) => {
                                const english = toEnglishDigits(e.target.value);
                                e.target.value = english;
                                handleChange(e);
                              }}
                            />
                            {codeError && (
                              <div
                                className="text-danger text-center mx-auto mt-1"
                                style={{ maxWidth: "300px" }}
                              >
                                {codeError}
                              </div>
                            )}
                          </div>
                        </>
                      )}

                      <div className="d-flex justify-content-center">
                        <button
                          className="btn btn-primary w-75 mx-auto"
                          type="submit"
                          disabled={isSubmitting}
                          style={{ maxWidth: "300px", width: "100%" }}
                        >
                          {step === 1 ? "ارسال کد" : "تأیید کد"}
                        </button>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>

             
            </div>

            {/* ستون تصویر */}
            <div
              className="col-lg-6 d-flex flex-column align-items-center justify-content-center"
              style={{ backgroundColor: "#2c3e50", color: "#fff", padding:"20px 40px" }}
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
