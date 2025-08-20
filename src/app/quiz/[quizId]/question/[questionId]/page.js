'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import HTMLRenderer from './components/HTMLRenderer';
import QuestionsRenderer from './components/QuestionsRenderer';
import "@/app/quiz/[quizId]/question/[questionId]/question.css";

export default function QuestionPage() {
  const router = useRouter();
  const { quizId } = useParams();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [questions, setQuestions] = useState([]);
  const [htmlContent, setHtmlContent] = useState('');
  const [loading, setLoading] = useState(true);

  // دریافت سوالات و تعیین حالت JSON یا HTML
  useEffect(() => {
    const fetchQuestions = async () => {
      if (!token) {
        Swal.fire({ icon: 'error', title: 'خطا', text: 'توکن آزمون یافت نشد.' });
        setLoading(false);
        return;
      }

      try {
        const target = `https://api.braintest.ir/v1/record/${token}/` 
        const res = await fetch(target);
        const contentType = res.headers.get('content-type') || '';
        const text = await res.text();

        if (!res.ok) {
          throw new Error(`خطا از سرور: ${text}`);
        }

        if (contentType.includes('application/json')) {
        
          const data = JSON.parse(text);
          setQuestions(data.questions || []);
          setHtmlContent('');
        } else if (contentType.includes('text/html')) {
          console.log("x2");
          console.log(target);
          
          router.push(target);
          console.log("x3");
        } else {
          setQuestions([]);
          setHtmlContent('');
          Swal.fire({ icon: 'warning', title: 'هشدار', text: 'فرمت پاسخ ناشناخته است.' });
        }
      } catch (error) {
        console.log(error);
      
        Swal.fire({ icon: 'error', title: 'خطا', text: 'مشکلی در دریافت سوالات پیش آمده است.' });
        console.error(error);
        setQuestions([]);
        setHtmlContent('');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [token]);

  // ارسال نتایج به سرور
  const handleSaveAnswers = useCallback(
    async (answers) => {
      if (!quizId) return;
      try {
        const record = questions.map((q) => {
          const ans = answers[q.num];
          return typeof ans === 'number' ? ans : null;
        });

        if (!record.some((r) => r !== null)) {
          Swal.fire({ icon: 'warning', title: 'هشدار', text: 'هیچ پاسخ معتبری برای ارسال وجود ندارد.' });
          return;
        }

        if (!token) throw new Error('توکن آزمون یافت نشد.');

        const res = await fetch(`https://api.braintest.ir/v1/record/${token}/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ record }),
        });

        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`خطا در ذخیره آزمون: ${errorText}`);
        }

        Swal.fire({
  icon: 'success',
  title: 'آزمون ثبت شد',
  text: 'نتایج شما با موفقیت ثبت شد.',
  confirmButtonText: 'مشاهده نتیجه',
}).then(async () => {
  const data = await res.json(); // نتیجه برگشتی از API
  const resultUrl = data?.result_url;

  if (resultUrl) {
    // باز کردن لینک در تب جدید
    window.open(resultUrl, "_blank");
  }
});

      } catch (error) {
        Swal.fire({ icon: 'error', title: 'خطا در ثبت آزمون', text: 'مشکلی در ارسال داده‌ها رخ داد.' });
        console.error(error);
      }
    },
    [quizId, questions, router, token]
  );

  if (loading) return <div>در حال بارگذاری سوالات...</div>;

  if (htmlContent) {
    return <HTMLRenderer htmlContent={htmlContent} />;
  }

  return <QuestionsRenderer questions={questions} onSave={handleSaveAnswers} />;
}
