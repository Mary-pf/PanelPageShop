'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
const UserContext = createContext(null);

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('loginToken');
      if (!token) {
        setLoadingUser(false);
        return;
      }

      try {
        // ✅ کال اصلی فقط همینجا
        const res = await axios.get(`${API_BASE}/auth/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // داده‌های کاربر + vip + alias همه تو همین ریسپانس هست
        setUser({ ...res.data, token });
      } catch (error) {
        console.error('❌ خطا در دریافت اطلاعات کاربر:', error);
        setUser(null);
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUser();
  }, []);

  const logout = () => {
    localStorage.removeItem('loginToken');
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, logout, loadingUser }}>
      {children}
    </UserContext.Provider>
  );
};
