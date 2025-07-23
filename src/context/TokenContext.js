"use client"; // چون React Context state داره و قراره در کل پروژه استفاده بشه

import React, { createContext, useContext, useState, useEffect } from "react";

const TokenContext = createContext({
  token: null,
  setToken: () => {},
});

// Provider کانتکست که کل برنامه رو می‌پوشونه
export function TokenProvider({ children }) {
  const [token, setToken] = useState(null);

  // اگر خواستی ذخیره‌سازی توکن در localStorage داشته باشی (اختیاری)
  useEffect(() => {
    // وقتی صفحه لود شد، اگر توکن تو localStorage بود بخوان
    const storedToken = localStorage.getItem("braintest_token");
    if (storedToken) setToken(storedToken);
  }, []);

  useEffect(() => {
    if (token) {
      localStorage.setItem("braintest_token", token);
    } else {
      localStorage.removeItem("braintest_token");
    }
  }, [token]);

  return (
    <TokenContext.Provider value={{ token, setToken }}>
      {children}
    </TokenContext.Provider>
  );
}

// hook اختصاصی برای استفاده آسان‌تر از کانتکست
export function useToken() {
  const context = useContext(TokenContext);
  if (!context) {
    throw new Error("useToken must be used within a TokenProvider");
  }
  return context;
}
