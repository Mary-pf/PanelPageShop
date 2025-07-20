// import axios from 'axios';
// import { Alert } from '@/utils/alerts';

// const API_BASE = "https://api.braintest.ir/v1";

// const axiosInstance = axios.create({
//   baseURL: API_BASE,
//   timeout: 20000,
// });

// // اضافه کردن توکن به درخواست‌هایی که نیاز به auth دارند
// axiosInstance.interceptors.request.use((config) => {
//   const needAuth = config?.needAuth ?? true; // پیش‌فرض: نیاز به auth دارد

//   if (needAuth) {
//     const token = localStorage.getItem("loginToken");
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     } else {
//       // اگر نیاز به احراز هویت هست ولی توکن نیست، جلوی درخواست گرفته بشه
//       return Promise.reject({
//         response: {
//           status: 401,
//           data: { message: "نیاز به ورود به سیستم دارید" },
//         },
//       });
//     }
//   }

//   return config;
// });

// // مدیریت خطاها
// axiosInstance.interceptors.response.use(
//   (response) => response,

//   (error) => {
//     const status = error.response?.status;
//     const message = error.response?.data?.message;

//     if (status === 401) {
//       localStorage.removeItem("loginToken");
//       if (typeof window !== "undefined") {
//         window.location.href = "/";
//       }
//     } else if (status === 403) {
//       Alert("عدم دسترسی", "شما اجازه انجام این عملیات را ندارید", "error");
//     } else if (status === 404) {
//       Alert("یافت نشد", message || "موردی با این مشخصات پیدا نشد", "warning");
//     } else if (status === 500) {
//       Alert("خطای سرور", "لطفاً بعداً تلاش کنید", "error");
//     } else if (message) {
//       Alert("خطا", message, "error");
//     }

//     return Promise.reject(error);
//   }
// );

// export default axiosInstance;
