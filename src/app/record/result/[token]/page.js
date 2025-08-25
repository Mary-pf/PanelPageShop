'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import "bootstrap/dist/css/bootstrap.min.css";
import { Spinner } from "react-bootstrap";

export default function Page() {
  const params = useParams();
  const [htmlContent, setHtmlContent] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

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

    setLoading(true); // شروع لودینگ

    fetch(`https://api.braintest.ir/v1/roadmap/result/${token}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(res => {
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return res.text();
      })
      .then(html => setHtmlContent(html))
      .catch(() => setError('خطای شبکه یا دریافت HTML.'))
      .finally(() => setLoading(false)); // پایان لودینگ
  }, [params]);

  // ۲) پس از آپدیت htmlContent، لود Chart.js و رندر نمودارها
  useEffect(() => {
    if (!htmlContent) return;

    (async () => {
      if (typeof Chart === 'undefined') {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }

      charts.forEach(cfg => {
        const canvas = document.getElementById(cfg.id);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        new Chart(ctx, {
          type: cfg.type,
          data: {
            labels: cfg.labels,
            datasets: [
              {
                label: cfg.title,
                data: cfg.data,
                fill: cfg.type === 'line' ? false : undefined,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: { position: 'bottom' },
              title: { display: true, text: cfg.title },
            },
          },
        });
      });
    })();
  }, [htmlContent]);

  // حالت خطا
  if (error) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
        <div className="bg-white p-4 rounded shadow text-center">
          <h1 className="text-danger mb-3">❌ خطا</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // حالت لودینگ
  if (loading) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
        <Spinner animation="border" role="status" variant="primary" />
        <p className="mt-3">در حال بارگذاری...</p>
      </div>
    );
  }

  // محتوای اصلی
  return (
    <div
      dangerouslySetInnerHTML={{ __html: htmlContent }}
      style={{ direction: 'rtl' }}
      className="container my-5 p-4 bg-white rounded shadow"
    />
  );
}
