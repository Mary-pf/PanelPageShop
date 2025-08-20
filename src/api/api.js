import axiosInstance from "./axiosInstance";
// ======================= Login ============================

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

//  ========================= alias ============================
// گرفتن لیست aliasها (اگر لازم باشه)
// export const getAliases = () => {
//   return axiosInstance.get("/auth/alias/"); // بستگی به API داره
// };

// افزودن alias جدید
export const addAlias = (mobile, token) => {
  return axiosInstance.post(
    "/auth/alias/",
    { mobile },
    {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 100000,
    }
  );
};

// حذف alias
export const deleteAlias = (aliasId, token) => {
  return axiosInstance.delete(`/auth/alias/${aliasId}/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};


