'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
export default function Page() {
  const params = useParams();
  const [htmlContent, setHtmlContent] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = params?.token;
    const authToken = localStorage.getItem('loginToken');

    if (!authToken) {
      setError('احراز هویت انجام نشده است.');
      return;
    }

    if (!token) return;
    fetch(`${API_BASE}/record/result/${token}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return res.text();
      })
      .then((html) => setHtmlContent(html))
      .catch(() => setError("خطای شبکه یا دریافت HTML."));
  }, [params]);

  if (error) {
    return (
      <div>
        <h1>❌ خطا</h1>
        <p>{error}</p>
      </div>
    );
  }

  if (!htmlContent) return <p>در حال دریافت اطلاعات...</p>;

  return (
    <iframe
      sandbox="allow-scripts allow-same-origin allow-modals"
      style={{
        width: '100%',
        height: '80vh',
        border: 'none',
        direction: 'rtl',
      }}
      srcDoc={htmlContent}
    />
  );
}
