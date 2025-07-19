'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';

export default function QuizResultPage() {
  const { recordToken } = useParams();
  const [reportData, setReportData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const token = localStorage.getItem('quizToken');
        if (!token) {
          setError('توکن پیدا نشد');
          return;
        }

        // توکن را به‌صورت دستی در هدر قرار می‌دهیم (اگر توکن quizToken با loginToken فرق دارد)
        const res = await axiosInstance.get(`/record/result/${recordToken}/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setReportData(res.data);
      } catch (err) {
        setError(err?.response?.data?.message || 'خطایی رخ داده است');
      }
    };

    fetchReport();
  }, [recordToken]);

  if (error) return <div>❌ خطا: {error}</div>;
  if (!reportData) return <div>⏳ در حال بارگذاری...</div>;

  return (
    <div>
      <h2>✅ نتیجه آزمون</h2>
      <pre>{JSON.stringify(reportData, null, 2)}</pre>
    </div>
  );
}
