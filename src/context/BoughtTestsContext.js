'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import axios from '@/lib/axiosInstance';

const BoughtTestsContext = createContext();

export const useBoughtTests = () => useContext(BoughtTestsContext);

export const BoughtTestsProvider = ({ children }) => {
  const [boughtTests, setBoughtTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBoughtTests() {
      try {
        const res = await axios.get('/record/'); // ✅ API واقعی
        const records = res.data.results.records || [];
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
