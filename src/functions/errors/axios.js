import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000", // آدرس اصلی بک‌اندت رو اینجا بذار
  headers: {
    "Content-Type": "application/json",
  },
});

// اضافه کردن توکن به همه درخواست‌ها (اگه وجود داشته باشه)
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
