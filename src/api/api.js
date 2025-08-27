"use client";

import axiosInstance from "./axiosInstance";
// ======================= Login ============================

export const sendCode = (mobile, isAdmin = false) => {
  return axiosInstance.get("/auth/", {
    params: { mobile,
      ...(isAdmin ? {"as-admin": 1} : {}),
     },
    timeout: 10000,
  });
};

export const verifyCode = (mobile, code, isAdmin = false) => {
  return axiosInstance.post("/auth/", {
    mobile,
    verification_code: code,
  },
{
  params:isAdmin ? {"as-admin": 1} : {},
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
    },
  );
};

// حذف alias
export const deleteAlias = (aliasId, token) => {
  return axiosInstance.delete(`/auth/alias/${aliasId}/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

//  ===================== cart ========================

// گرفتن سبد خرید
export const fetchCartAPI = async (token) => {
  const res = await axiosInstance.get("/pay/cart/", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data.cart;
};
// افزایش تعداد محصول
export const increaseCartItem = async (token, productToken, count) => {
  await axiosInstance.put(
    `/pay/cart/${productToken}/`,
    { count },
    { headers: { Authorization: `Bearer ${token}` } },
  );
};

// کاهش تعداد محصول
export const decreaseCartItem = async (token, productToken, count) => {
  await axiosInstance.put(
    `/pay/cart/${productToken}/`,
    { count },
    { headers: { Authorization: `Bearer ${token}` } },
  );
};

// حذف یک محصول
export const removeCartItem = async (token, productToken) => {
  if (!productToken) throw new Error("توکن محصول برای حذف لازم است.");
  const url = `pay/cart/${productToken}/`;
  console.log("DELETE URL:", url);
  const res = await axiosInstance.delete(
    url,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  console.log(res);
  
  return res;
};

// حذف همه محصولات
export const clearCart = async (token) => {
  console.log("delete All call");
  
  await axiosInstance.delete("/pay/cart/", {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// پرداخت نهایی
export const checkoutCart = async (token, payload = {}) => {
  const res = await axiosInstance.patch("/pay/cart/", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};
