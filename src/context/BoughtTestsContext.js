'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios'; // ایمپورت axios معمولی

const BoughtTestsContext = createContext();

export const useBoughtTests = () => useContext(BoughtTestsContext);

export const BoughtTestsProvider = ({ children }) => {
  const [boughtTests, setBoughtTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBoughtTests() {
      try {
        const token = localStorage.getItem('quizToken'); // یا loginToken بسته به استفاده
        if (!token) {
          console.warn('توکن پیدا نشد');
          setBoughtTests([]);
          setLoading(false);
          return;
        }

        const res = await axios.get('https://api.braintest.ir/v1/record/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const records = res.data.results?.records || [];
        setBoughtTests(records);
      } catch (error) {
        console.error('خطا در دریافت آزمون‌ها:', error);
        setBoughtTests([]);
      } finally {
        setLoading(false);
      }
    }

    fetchBoughtTests();
  }, []);

  return (
    <BoughtTestsContext.Provider value={{ boughtTests, loading }}>
      {children}
    </BoughtTestsContext.Provider>
  );
};
