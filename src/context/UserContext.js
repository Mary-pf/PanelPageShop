'use client';

import React, { createContext, useContext, useState, useEffect } from "react";
// import axios from "axios";
import axios from '@/lib/axiosInstance';


const API_BASE = "https://api.braintest.ir/v1";

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("loginToken");
    if (token) {
      // درخواست اطلاعات کامل کاربر با توکن
      axios.get(`${API_BASE}/auth/alias/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setUser({ ...res.data, token });
      })
      .catch(() => {
        // اگر توکن نامعتبر بود، حذفش کن
        // localStorage.removeItem("loginToken");
        setUser(null);
      })
      .finally(() => setLoadingUser(false));
    } else {
      setLoadingUser(false);
    }
  }, []);

  // تابع خروج از حساب (اختیاری)
  const logout = () => {
    localStorage.removeItem("loginToken");
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, logout, loadingUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
