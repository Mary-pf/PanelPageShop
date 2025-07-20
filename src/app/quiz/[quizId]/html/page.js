'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';

export default function HtmlPage() {
  const { quizId } = useParams();
  const router = useRouter();
  const [htmlContent, setHtmlContent] = useState(null);
  const htmlContainerRef = useRef(null);

  useEffect(() => {
    if (!quizId) return;

    fetch(`/api/html/${quizId}`)
      .then((res) => res.text())
      .then((html) => {
        setHtmlContent(html);

        // اجرای اسکریپت‌ها بعد از بارگذاری HTML
        setTimeout(() => {
          const container = htmlContainerRef.current;
          if (container) {
            const scripts = container.querySelectorAll("script");
            scripts.forEach((script) => {
              const newScript = document.createElement("script");
              newScript.text = script.innerText;
              script.parentNode.replaceChild(newScript, script);
            });
          }
        }, 0);
      })
      .catch((err) => {
        console.error("خطا در دریافت HTML:", err);
      });
  }, [quizId]);

  if (!htmlContent) {
    return <p>در حال بارگذاری...</p>;
  }

  return (
    <div
      ref={htmlContainerRef}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
      style={{ direction: 'rtl' }}
      className="container mt-4"
    />
  );
}
