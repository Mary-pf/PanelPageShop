'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function RenderHtmlPage() {
  const { recordToken } = useParams();
  const [htmlContent, setHtmlContent] = useState('');

  useEffect(() => {
    const fetchHtml = async () => {
      try {
        const res = await fetch(`https://api.braintest.ir/v1/record/${recordToken}/`);
        const text = await res.text();
        setHtmlContent(text);
      } catch (error) {
        setHtmlContent('<p style="color:red;">خطا در دریافت محتوا</p>');
      }
    };
    fetchHtml();
  }, [recordToken]);

  return (
    <div
      dangerouslySetInnerHTML={{ __html: htmlContent }}
      style={{ direction: 'rtl', padding: '2rem' }}
    />
  );
}
