// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import { Formik, Form, Field, ErrorMessage } from "formik";
// import { useRouter, useSearchParams } from "next/navigation";
// import * as Yup from "yup";
// import { sendCode, verifyCode } from "@/api/api";
// import { Alert } from "@/utils/alerts";
// import { useLoading } from "@/context/LoadingContext";
// import { useUser } from "@/context/UserContext";
// import "@/app/css/stylelogin.css";

// const Login = () => {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const isAdmin = searchParams.get("as_admin") === "1";

//   const { showLoader, hideLoader } = useLoading();
//   const { setUser } = useUser();

//   const [checkingToken, setCheckingToken] = useState(true);
//   const [step, setStep] = useState(1);
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [codeError, setCodeError] = useState("");

//   const codeInputsRef = useRef([]);
//   const setFieldValueRef = useRef(null);
//   const submitFormRef = useRef(null);
//   const otpAbortControllerRef = useRef(null);

//   // تبدیل اعداد فارسی به انگلیسی
//   const toEnglishDigits = (input) => {
//     if (!input) return input;
//     return input
//       .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
//       .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));
//   };

//   // بررسی توکن ذخیره‌شده
//   useEffect(() => {
//     const token = localStorage.getItem("loginToken");
//     if (token) {
//       showLoader("در حال انتقال به داشبورد ...");
//       router.replace("/dashboard");
//     } else {
//       setCheckingToken(false);
//     }
//   }, [router, showLoader]);

//   useEffect(() => {
//     if (checkingToken) showLoader("لطفا صبر کنید ...");
//     else hideLoader();
//   }, [checkingToken, showLoader, hideLoader]);

//   // اعتبارسنجی شماره موبایل
//   const Step1Schema = Yup.object({
//     phone: Yup.string()
//       .required("شماره موبایل الزامی است")
//       .matches(/^09\d{9}$/, "شماره موبایل باید با 09 شروع شود و 11 رقم باشد")
//       .test(
//         "no-persian",
//         "شماره موبایل فقط می‌تواند شامل اعداد انگلیسی باشد",
//         (value) => !/[۰-۹٠-٩]/.test(value),
//       ),
//   });

//   const handleSendCode = async (values, actions) => {
//     setCodeError("");
//     showLoader("در حال ارسال کد...");
//     try {
//       const englishPhone = toEnglishDigits(values.phone);
//       const res = await sendCode(englishPhone, isAdmin);

//       if (res.status === 200) {
//         setPhoneNumber(englishPhone);
//         setStep(2);
//         // فوکوس اولیه روی اولین input (چپ‌ترین) — برای چپ→راست
//         setTimeout(() => codeInputsRef.current[0]?.focus(), 100);
//       } else {
//         Alert("خطا", res.data.message || "ارسال کد با خطا مواجه شد", "error");
//       }
//     } catch (err) {
//       const status = err.response?.status;
//       const serverMessage =
//         err.response?.data?.message || err.response?.data?.detail;

//       if (status === 429) {
//         setCodeError(
//           serverMessage ||
//             "تعداد درخواست‌ها زیاد بوده است. لطفاً کمی بعد دوباره تلاش کنید.",
//         );
//       } else if (serverMessage) {
//         setCodeError(`خطا: ${serverMessage} (کد ${status || "نامشخص"})`);
//       } else {
//         setCodeError(`خطای شبکه یا داخلی: ${err.message}`);
//       }

//       console.error("Send Code Error:", err);
//     } finally {
//       hideLoader();
//       actions.setSubmitting(false);
//     }
//   };

//   const handleVerifyCode = async (values, actions) => {
//     // <<< مهم: دیگر reverse() نداریم — چون ترتیب inputs چپ->راست است
//     const englishCode = values.code.map(toEnglishDigits).join("");

//     if (englishCode.length !== 5) {
//       setCodeError("کد تأیید باید ۵ رقم باشد");
//       actions.setSubmitting(false);
//       return;
//     }

//     if (/[^\d]/.test(englishCode)) {
//       setCodeError("کد فقط می‌تواند شامل اعداد انگلیسی باشد");
//       actions.setSubmitting(false);
//       return;
//     }

//     setCodeError("");
//     showLoader("در حال ورود ...");

//     try {
//       const res = await verifyCode(phoneNumber, englishCode, isAdmin);

//       if (res.status === 200) {
//         const userData = res.data;
//         localStorage.setItem("loginToken", userData.token);
//         setUser({
//           id: userData.id,
//           mobile: userData.mobile,
//           aliases: userData.aliases,
//           new_user: userData.new_user,
//           token: userData.token,
//         });

//         const hasCompletedProfile = userData.new_user;
//         showLoader("در حال انتقال به داشبورد ...");
//         await new Promise((resolve) => setTimeout(resolve, 1000));
//         router.push(hasCompletedProfile ? "/complete-profile" : "/dashboard");
//       } else {
//         Alert("خطا", res.data.message || "کد نادرست", "error");
//       }
//     } catch (err) {
//       setCodeError("کد تایید وارد شده صحیح نمی‌باشد.");
//       actions.resetForm({
//         values: { phone: phoneNumber, code: ["", "", "", "", ""] },
//       });
//     } finally {
//       hideLoader();
//       actions.setSubmitting(false);
//     }
//   };

//   // فوکوس روی فیلدها
//   useEffect(() => {
//     if (step === 1) document.querySelector('input[name="phone"]')?.focus();
//   }, [step]);

//   // ---------- AUTOFILL (Web OTP) ----------
//   const attemptAutoFillOTP = async () => {
//     if (otpAbortControllerRef.current) {
//       try {
//         otpAbortControllerRef.current.abort();
//       } catch {}
//     }
//     const controller = new AbortController();
//     otpAbortControllerRef.current = controller;

//     if (
//       typeof navigator !== "undefined" &&
//       navigator.credentials &&
//       typeof navigator.credentials.get === "function"
//     ) {
//       try {
//         const promise = navigator.credentials.get({
//           otp: { transport: ["sms"] },
//           signal: controller.signal,
//         });

//         const timeout = new Promise((_, rej) =>
//           setTimeout(() => rej(new Error("otp-timeout")), 60000),
//         );

//         const credential = await Promise.race([promise, timeout]);
//         const content = credential?.code || credential?.otp || "";

//         const match = (content || "").match(/(\d{5})/);
//         if (match) {
//           const code = match[1];
//           const digits = code.split("");
//           if (setFieldValueRef.current) {
//             for (let i = 0; i < 5; i++) {
//               setFieldValueRef.current(`code[${i}]`, digits[i] || "");
//             }
//             // فوکوس روی آخرین و سپس سابمیت
//             codeInputsRef.current[4]?.focus();
//             setTimeout(() => {
//               submitFormRef.current?.();
//             }, 300);
//             return;
//           }
//         }
//       } catch (err) {
//         // ignore
//       }
//     }
//   };

//   useEffect(() => {
//     if (step === 2) {
//       attemptAutoFillOTP();
//     } else {
//       if (otpAbortControllerRef.current) {
//         try {
//           otpAbortControllerRef.current.abort();
//         } catch {}
//         otpAbortControllerRef.current = null;
//       }
//     }
//     return () => {
//       if (otpAbortControllerRef.current) {
//         try {
//           otpAbortControllerRef.current.abort();
//         } catch {}
//       }
//     };
//   }, [step]);

//   // ---------- PASTE HANDLER ----------
//   useEffect(() => {
//     const onPaste = (e) => {
//       const text = e.clipboardData?.getData("text") || "";
//       const match = text.match(/(\d{5})/);
//       if (match && setFieldValueRef.current) {
//         const digits = match[1].split("");
//         for (let i = 0; i < 5; i++) {
//           setFieldValueRef.current(`code[${i}]`, digits[i] || "");
//         }
//         setTimeout(() => {
//           submitFormRef.current?.();
//         }, 200);
//       }
//     };

//     document.addEventListener("paste", onPaste);
//     return () => document.removeEventListener("paste", onPaste);
//   }, []);

//   // مدیریت تغییر در OTP
//   const handleCodeInputChange = (e, index, values, setFieldValue) => {
//     const val = toEnglishDigits(e.target.value).replace(/\D/g, "");
//     const char = val.slice(-1);
//     setFieldValue(`code[${index}]`, char);
//     setCodeError("");

//     // حرکت به input بعدی (چپ->راست)
//     if (char && index < values.code.length - 1) {
//       codeInputsRef.current[index + 1]?.focus();
//     }
//   };

//   const handleKeyDown = (e, index, values) => {
//     if (e.key === "Backspace") {
//       if (!values.code[index] && index > 0) {
//         e.preventDefault();
//         codeInputsRef.current[index - 1]?.focus();
//       }
//     }
//     if (e.key === "ArrowLeft" && index > 0) {
//       codeInputsRef.current[index - 1]?.focus();
//     }
//     if (e.key === "ArrowRight" && index < values.code.length - 1) {
//       codeInputsRef.current[index + 1]?.focus();
//     }
//   };

//   return (
//     <div className="limiter">
//       {!checkingToken && (
//         <div className="container-login100">
//           <div
//             className="row g-0"
//             style={{ minHeight: "90vh", position: "relative" }}
//           >
//             <div className="col-lg-6 d-flex align-items-center justify-content-center bg-light rounded-3 position-relative">
//               <div className="login100-form-wrapper w-100 p-4">
//                 <h2 className="txt-4 mb-4 text-center">ورود / ثبت‌نام</h2>
//                 <Formik
//                   initialValues={{ phone: "", code: ["", "", "", "", ""] }}
//                   validationSchema={step === 1 ? Step1Schema : null}
//                   onSubmit={(values, actions) => {
//                     if (step === 1) handleSendCode(values, actions);
//                     else handleVerifyCode(values, actions);
//                   }}
//                 >
//                   {({
//                     isSubmitting,
//                     values,
//                     setFieldValue,
//                     touched,
//                     errors,
//                     submitForm,
//                   }) => {
//                     setFieldValueRef.current = setFieldValue;
//                     submitFormRef.current = submitForm;

//                     return (
//                       <Form className="text-center">
//                         {step === 1 && (
//                           <div className="mb-3">
//                             <Field
//                               name="phone"
//                               className={`form-control rounded-1 mx-auto ${
//                                 touched.phone && errors.phone
//                                   ? "is-invalid"
//                                   : ""
//                               }`}
//                               style={{ maxWidth: "300px" }}
//                               placeholder="شماره موبایل"
//                               onChange={(e) => {
//                                 e.target.value = toEnglishDigits(
//                                   e.target.value,
//                                 );
//                                 setFieldValue("phone", e.target.value);
//                               }}
//                             />
//                             <ErrorMessage
//                               name="phone"
//                               component="div"
//                               className="invalid-feedback text-start mx-auto"
//                               style={{ maxWidth: "300px" }}
//                             />
//                           </div>
//                         )}

//                         {step === 2 && (
//                           <div className="mb-3 d-flex flex-column align-items-center">
//                             <div className="d-flex justify-content-center mb-2">
//                               {values.code.map((c, idx) => (
//                                 <input
//                                   key={idx}
//                                   type="text"
//                                   maxLength={1}
//                                   ref={(el) =>
//                                     (codeInputsRef.current[idx] = el)
//                                   }
//                                   value={c}
//                                   onChange={(e) =>
//                                     handleCodeInputChange(
//                                       e,
//                                       idx,
//                                       values,
//                                       setFieldValue,
//                                     )
//                                   }
//                                   inputMode="numeric"
//                                   onKeyDown={(e) =>
//                                     handleKeyDown(e, idx, values)
//                                   }
//                                   className="form-control text-center mx-1"
//                                   style={{
//                                     width: "50px",
//                                     fontSize: "1.2rem",
//                                     borderRadius: "6px",
//                                     border: codeError
//                                       ? "1px solid #dc2626"
//                                       : "1px solid #ccc",
//                                     textAlign: "center",
//                                     direction: "ltr", // <<< مهم: چپ -> راست
//                                   }}
//                                 />
//                               ))}
//                             </div>

//                             {codeError && (
//                               <div
//                                 className="invalid-feedback d-block mb-2"
//                                 style={{ textAlign: "center" }}
//                               >
//                                 {codeError}
//                               </div>
//                             )}

//                             <button
//                               type="button"
//                               className="btn btn-link text-decoration-none"
//                               onClick={() => {
//                                 setStep(1);
//                                 setCodeError("");
//                               }}
//                               style={{ fontSize: "0.9rem" }}
//                             >
//                               ویرایش شماره موبایل
//                             </button>
//                           </div>
//                         )}

//                         <button
//                           type="submit"
//                           className="btn btn-primary w-75 mx-auto"
//                           disabled={isSubmitting}
//                           style={{ maxWidth: "300px", width: "100%" }}
//                         >
//                           {isSubmitting
//                             ? step === 1
//                               ? "در حال ارسال کد..."
//                               : "در حال انتقال..."
//                             : step === 1
//                               ? "ارسال کد"
//                               : "تأیید کد"}
//                         </button>
//                       </Form>
//                     );
//                   }}
//                 </Formik>
//               </div>
//             </div>

//             <div
//               className="col-lg-6 d-flex flex-column align-items-center justify-content-center bg-c"
//               style={{
//                 backgroundColor: "#2c3e50",
//                 color: "#fff",
//                 padding: "20px 40px",
//               }}
//             >
//               <img
//                 src="/images/inverted_logo.png"
//                 alt="BrainTest Logo"
//                 className="img-fluid"
//                 style={{ maxWidth: "60%" }}
//               />
//               <p className="mt-3 fw-bold">BrainTest</p>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Login;
