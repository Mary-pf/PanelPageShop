// src/api/auth.js
import axiosInstance from "./axiosInstance";

// ارسال کد تایید (مرحله ۱)
export const sendCode = (mobile) => {
  return axiosInstance.get("/auth/", {
    params: { mobile },
    timeout: 10000,
  });
};


export const verifyCode = (mobile, code) => {
  return axiosInstance.post("/auth/", {
    mobile,
    verification_code: code,
  });
};
