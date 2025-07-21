'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Swal from 'sweetalert2';

export default function HtmlRenderPage() {
  const searchParams = useSearchParams();
  // const token = searchParams.get('token');

const { token } = useParams();


  const [htmlContent, setHtmlContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHtml = async () => {
      if (!token) {
        Swal.fire({ icon: 'error', title: 'خطا', text: 'توکن یافت نشد.' });
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`https://api.braintest.ir/v1/record/result/${token}/`);
        const contentType = res.headers.get('content-type');
        const text = await res.text();

        if (!res.ok) throw new Error(`خطا در دریافت: ${text}`);

        if (contentType?.includes('text/html')) {
          setHtmlContent(text);
        } else {
          Swal.fire({ icon: 'error', title: 'خطا', text: 'پاسخ HTML نبود.' });
        }
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'خطا', text: 'مشکل در دریافت HTML.' });
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHtml();
  }, [token]);

  useEffect(() => {
    if (!htmlContent) return;

    const loadJquery = document.createElement('script');
    loadJquery.src = "https://code.jquery.com/jquery-3.6.0.min.js";
    loadJquery.onload = () => {
      const container = document.getElementById('html-container');
      if (!container) return;
      const scripts = container.getElementsByTagName('script');
      for (let i = 0; i < scripts.length; i++) {
        const newScript = document.createElement('script');
        if (scripts[i].src) {
          newScript.src = scripts[i].src;
        } else {
          newScript.text = scripts[i].text;
        }
        document.body.appendChild(newScript);
      }
    };
    document.head.appendChild(loadJquery);
  }, [htmlContent]);

  if (loading) return <div>در حال بارگذاری...</div>;
  if (!htmlContent) return <div>محتوایی یافت نشد.</div>;

  return (
    <div id="html-container" className="container mt-4" dangerouslySetInnerHTML={{ __html: htmlContent }} style={{ direction: 'rtl' }} />
  );
}
