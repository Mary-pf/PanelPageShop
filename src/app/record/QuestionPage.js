'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import HTMLRenderer from './[recordId]/components/HTMLRenderer';
import QuestionsRenderer from './[recordId]/components/QuestionsRenderer';
import "@/app/quiz/[quizId]/question/[questionId]/question.css";

export default function QuestionPage() {
  
  const router = useRouter();
  const { recordId } = useParams();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [questions, setQuestions] = useState([]);
  const [htmlContent, setHtmlContent] = useState('');
  const [loading, setLoading] = useState(true);

  // دریافت سوالات و تعیین حالت JSON یا HTML
useEffect(() => {
  const fetchQuestions = async () => {
    try {
      if (!token) {
        throw new Error("توکن یافت نشد.");
      }

      const res = await fetch(`https://api.braintest.ir/v1/roadmap/${token}/`);
      if (!res.ok) {
        throw new Error("خطا در دریافت سوالات");
      }

      const data = await res.json();
      console.log("✅ داده سوالات:", data);

      // فرض می‌کنیم سوالات داخل data.questions است
      // اگر ساختار فرق داره، بر اساسش تنظیم کن
      if (!data.questions || !Array.isArray(data.questions)) {
        throw new Error("سوالات یافت نشد");
      }

      setQuestions(data.questions);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
      Swal.fire({ icon: "error", title: "خطا", text: error.message });
    }
  };

  fetchQuestions();
}, [token]);


  // ارسال نتایج به سرور
 const handleSaveAnswers = useCallback(
  async (answers) => {
    if (!recordId) return;

    try {
      const payload = questions.map((q) => ({
        question_num: q.num,
        answer: answers[q.num] ?? null,
      }));

      if (!payload.some((p) => p.answer !== null)) {
        Swal.fire({
          icon: "warning",
          title: "هشدار",
          text: "هیچ پاسخ معتبری برای ارسال وجود ندارد.",
        });
        return;
      }

      if (!token) throw new Error("توکن آزمون یافت نشد.");

      // ارسال پاسخ‌ها
      const res = await fetch(`https://api.braintest.ir/v1/roadmap/${token}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ answers: payload }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`خطا در ذخیره آزمون: ${errorText}`);
      }

      // بررسی مقدار in_generate_ai_waitlist
      const responseData = await res.json();
      const inGenerateWaitlist = responseData?.in_generate_ai_waitlist;

      // اگر باید گزارش AI ساخته بشه
      if (inGenerateWaitlist === false) {
        // ارسال PATCH برای شروع تولید گزارش AI
        try {
          const reportRes = await fetch(
            `https://api.braintest.ir/v1/roadmap/${token}/`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
            }
          );

          if (!reportRes.ok) {
            const errorMsg = await reportRes.text();
            throw new Error(`خطا در تولید گزارش AI: ${errorMsg}`);
          }

          // نمایش پیام موفقیت با انتظار
          Swal.fire({
            icon: "success",
            title: "آزمون ثبت شد",
            html: `
              نتایج شما با موفقیت ثبت شد.<br />
              گزارش تحلیلی هوش مصنوعی در حال تولید است.<br />
              این فرایند حدود ۷ تا ۱۰ دقیقه زمان می‌برد.
            `,
            confirmButtonText: "مشاهده نتیجه",
          }).then(() => {
            router.push(`/quiz/result/${token}`);
          });

        } catch (reportErr) {
          console.error("❌ خطا در ارسال PATCH تولید گزارش:", reportErr);
          Swal.fire({
            icon: "warning",
            title: "ثبت شد، اما گزارش AI تولید نشد",
            text: "پاسخ‌ها ثبت شدند اما مشکلی در ایجاد گزارش رخ داد. لطفاً بعداً بررسی کنید.",
            confirmButtonText: "رفتن به صفحه نتیجه",
          }).then(() => {
            router.push(`/quiz/result/${token}`);
          });
        }
      } else {
        // کاربر قبلاً در لیست انتظار بوده
        Swal.fire({
          icon: "info",
          title: "آزمون ثبت شد",
          text: "پاسخ‌های شما قبلاً ثبت شده‌اند و گزارش در حال تولید است. لطفاً بعداً صفحه نتیجه را بررسی کنید.",
          confirmButtonText: "مشاهده نتیجه",
        }).then(() => {
          router.push(`/quiz/result/${token}`);
        });
      }

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "خطا در ثبت آزمون",
        text: "مشکلی در ارسال داده‌ها رخ داد.",
      });
      console.error(error);
    }
  },
  [recordId, questions, router, token]
);


  if (loading) return <div>در حال بارگذاری سوالات...</div>;

  if (htmlContent) {
    return <HTMLRenderer htmlContent={htmlContent} />;
  }

  return <QuestionsRenderer questions={questions} onSave={handleSaveAnswers} />;
}