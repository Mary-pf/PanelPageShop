"use client";

import React, { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import AuthFormikControl from "@/components/authForm/AuthFormikControl";
import { useRouter } from "next/navigation";
import { Alert } from "@/utils/alerts";
import axios from "axios";
import "./css/stylelogin.css";

const API_BASE = "https://api.braintest.ir/v1";

const Login = () => {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");

  const handleSendCode = async (values, actions) => {
    try {
      const res = await axios.get(`${API_BASE}/auth/`, {
        params: {
          mobile: values.phone,
        },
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
      console.log("📤 ارسال تایید:", {
        mobile: phoneNumber,
        code: values.code,
      });

      const res = await axios.post(`${API_BASE}/auth/`, {
        mobile: phoneNumber,
        code: values.code,
      });

      if (res.status === 200) {
        localStorage.setItem("loginToken", JSON.stringify(res.data));
        router.push("/");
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
    <div className="wrap-login100">
      <Formik
        initialValues={{ phone: "", code: "" }}
        validationSchema={Yup.object({
          phone: Yup.string()
            .required("شماره موبایل را وارد کنید")
            .matches(/^09\d{9}$/, "شماره معتبر نیست"),
          code:
            step === 2
              ? Yup.string()
                  .required("کد را وارد کنید")
                  .matches(/^\d{4,6}$/, "کد باید عددی باشد")
              : Yup.string(),
        })}
        onSubmit={(values, actions) => {
          step === 1
            ? handleSendCode(values, actions)
            : handleVerifyCode(values, actions);
        }}
      >
        {(formik) => (
          <Form className="login100-form validate-form d-flex flex-column align-items-center justify-content-center">
            <span className="login100-form-title">ورود با کد تأیید</span>

            {step === 1 && (
              <AuthFormikControl
                control="input"
                type="text"
                name="phone"
                icon="fa fa-mobile"
                label="شماره موبایل"
              />
            )}

            {step === 2 && (
              <AuthFormikControl
                control="input"
                type="text"
                name="code"
                icon="fa fa-key"
                label="کد تایید"
              />
            )}

            <div className="container-login100-form-btn mt-3">
              <button
                type="submit"
                className="login100-form-btn"
                disabled={formik.isSubmitting}
              >
                {formik.isSubmitting
                  ? "در حال پردازش..."
                  : step === 1
                  ? "ارسال کد تایید"
                  : "تایید و ورود"}
              </button>
            </div>
          </Form>
        )}
      </Formik>

      <div className="login100-pic js-tilt" data-tilt>
        <img src="/auth/images/img-01.png" alt="auth" />
      </div>
    </div>
  );
};

export default Login;
