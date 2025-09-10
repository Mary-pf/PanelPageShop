// src/utils/axiosInstance.js
"use client";
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "https://api.braintest.ir/v1",
  headers: { "Content-Type": "application/json" },
});

// اضافه کردن توکن به هر درخواست
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("loginToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// هندل کردن خطای 401
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("loginToken");

      // ریدایرکت به صفحه لاگین
      if (typeof window !== "undefined") {
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
