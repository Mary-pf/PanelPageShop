'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function Page() {
  const params = useParams();
  const [htmlContent, setHtmlContent] = useState('');
  const [error, setError] = useState(null);

  // پیکربندی سه نمودار به صورت آرایه‌ای از آبجکت‌ها
  const charts = [
    {
      id: 'Chart1',
      type: 'line',
      labels: ['ژانویه', 'فوریه', 'مارس', 'آوریل'],
      data: [10, 25, 15, 30],
      title: 'نمودار خطی فروش',
    },
    {
      id: 'Chart2',
      type: 'bar',
      labels: ['A', 'B', 'C', 'D'],
      data: [12, 19, 3, 5],
      title: 'نمودار میله‌ای نمونه',
    },
    {
      id: 'Chart3',
      type: 'pie',
      labels: ['قرمز', 'آبی', 'زرد'],
      data: [30, 50, 20],
      title: 'نمودار دایره‌ای درصد‌ها',
    },
  ];

  // ۱) دریافت HTML از API
  useEffect(() => {
    const token = params?.token;
    const authToken = localStorage.getItem('loginToken');
    if (!authToken) {
      setError('احراز هویت انجام نشده است.');
      return;
    }
    if (!token) return;

    fetch(`https://api.braintest.ir/v1/record/result/${token}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(res => {
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return res.text();
      })
      .then(html => setHtmlContent(html))
      .catch(() => setError('خطای شبکه یا دریافت HTML.'));
  }, [params]);

  // ۲) پس از آپدیت htmlContent، لود Chart.js و رندر نمودارها
  useEffect(() => {
  if (!htmlContent) return;

  const timeout = setTimeout(async () => {
    try {
      if (typeof Chart === 'undefined') {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }

      // جستجوی تمام المنت‌های canvas
      const allCanvas = document.querySelectorAll("canvas");

      allCanvas.forEach((canvas, index) => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // داده‌های فرضی نمونه – تو می‌تونی بر اساس دیتا تگ یا className، نوع چارت و دیتا رو استخراج کنی
        const type = canvas.dataset.type || "bar";
        const labels = JSON.parse(canvas.dataset.labels || "[]");
        const data = JSON.parse(canvas.dataset.data || "[]");
        const title = canvas.dataset.title || "نمودار";

        new Chart(ctx, {
          type,
          data: {
            labels,
            datasets: [
              {
                label: title,
                data,
                fill: type === "line" ? false : undefined,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: { position: "bottom" },
              title: { display: true, text: title },
            },
          },
        });
      });
    } catch (err) {
      console.error("خطا در رندر چارت:", err);
    }
  }, 100); // 100 میلی‌ثانیه تأخیر برای اطمینان از رندر HTML

  return () => clearTimeout(timeout);
}, [htmlContent]);


  if (error) {
    return (
      <div>
        <h1>❌ خطا</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div
      dangerouslySetInnerHTML={{ __html: htmlContent }}
      style={{ direction: 'rtl' }}
    />
  );
}
