'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function QuizResultPage() {
  const { quizId } = useParams(); // اینجا همون RecordToken هست
  const [reportHtml, setReportHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!quizId) return;

    setLoading(true);

    fetch(`https://api.braintest.ir/v1/record/result/${quizId}/`)
      .then(res => {
        if (!res.ok) throw new Error('خطا در بارگیری گزارش');
        return res.text();  // چون HTML میاد
      })
      .then(html => {
        setReportHtml(html);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [quizId]);

  if (loading) return <div>در حال بارگذاری گزارش...</div>;
  if (error) return <div>خطا: {error}</div>;

  return (
    <div className="container py-4" dir="rtl">
      <h2 className="text-center mb-4">گزارش آزمون</h2>
      <div dangerouslySetInnerHTML={{ __html: reportHtml }} />
    </div>
  );
}
