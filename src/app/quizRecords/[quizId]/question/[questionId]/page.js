"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import Swal from "sweetalert2";
import HTMLRenderer from "./components/HTMLRenderer";
import QuestionsRenderer from "./components/QuestionsRenderer";
import "@/app/quiz/[quizId]/question/[questionId]/question.css";

export default function QuestionPage() {
  const router = useRouter();
  const { quizId } = useParams();
  const searchParams = useSearchParams();
  const token = searchParams.get("token"); // توکن آزمون
  const roadmapToken = searchParams.get("roadmap"); // توکن رودمپ اصلی

  const [questions, setQuestions] = useState([]);
  const [htmlContent, setHtmlContent] = useState("");
  const [loading, setLoading] = useState(true);

  // تابع دانلود فایل JSON
  const downloadJsonFile = useCallback((obj, filename) => {
    const jsonStr = JSON.stringify(obj, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "data.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  // دریافت سوالات و تعیین حالت JSON یا HTML
  useEffect(() => {
    const fetchQuestions = async () => {
      if (!token) {
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: "توکن آزمون یافت نشد.",
        });
        setLoading(false);
        return;
      }

      try {
        const target = `https://api.braintest.ir/v1/record/${token}/`;
        const res = await fetch(target);
        const contentType = res.headers.get("content-type") || "";
        const text = await res.text();

        if (!res.ok) {
          throw new Error(`خطا از سرور: ${text}`);
        }

        if (contentType.includes("application/json")) {
          const data = JSON.parse(text);
          setQuestions(data.questions || []);
          setHtmlContent("");
        } else if (contentType.includes("text/html")) {
          console.log("x2");
          console.log(target);
          router.push(target);
          console.log("x3");
        } else {
          setQuestions([]);
          setHtmlContent("");
          Swal.fire({
            icon: "warning",
            title: "هشدار",
            text: "فرمت پاسخ ناشناخته است.",
          });
        }
      } catch (error) {
        console.log(error);
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: "مشکلی در دریافت سوالات پیش آمده است.",
        });
        console.error(error);
        setQuestions([]);
        setHtmlContent("");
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
          return ans !== undefined && ans !== null && ans !== "" ? ans : null;
        });

        console.log("answers:", answers);
        console.log("record:", record);

        if (!record.some((r) => r !== null)) {
          Swal.fire({
            icon: "warning",
            title: "هشدار",
            text: "هیچ پاسخ معتبری برای ارسال وجود ندارد.",
          });
          return;
        }

        if (!token) throw new Error("توکن آزمون یافت نشد.");

        const requestData = { record };
        const res = await fetch(
          `https://api.braintest.ir/v1/record/${token}/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(requestData),
          },
        );

        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`خطا در ذخیره آزمون: ${errorText}`);
        }

        // موفقیت آمیز بود
        Swal.fire({
          icon: "success",
          title: "آزمون ثبت شد",
          text: "آزمون شما ثبت شد. برای مشاهده نتیجه به پنل خود مراجعه کنید و یا از برگزارکننده آزمون (متخصص، کلینیک، مدرسه و ...) نتیجه را دریافت کنید.",
          timer: 4000,
          showConfirmButton: false,
          willClose: () => {
            router.push(`/roadmap?token=${roadmapToken}`);
          },
        });
      } catch (error) {
        let errors = {};

        if (error.response) {
          errors.status = error.response.status;
          errors.response = error.response.data;
        } else {
          errors.message = error.message;
        }

        // دانلود فایل .bt در صورت خطا
        const requestData = {
          record: questions.map((q) => {
            const ans = answers[q.num];
            return typeof ans === "number" ? ans : null;
          }),
        };

        downloadJsonFile({ data: requestData, errors: errors }, `${token}.bt`);

        Swal.fire({
          icon: "error",
          title: "خطا در ثبت آزمون",
          text: "آزمون شما با خطا مواجه شد. فایلی که با فرمت .bt دانلود شده است را به پشتیبانی تحویل دهید تا مشکل شما حل شود.",
        });
        console.error(error);
      }
    },
    [quizId, questions, router, token, downloadJsonFile],
  );

  if (loading) return <div>در حال بارگذاری سوالات...</div>;

  if (htmlContent) {
    return <HTMLRenderer htmlContent={htmlContent} />;
  }

  return <QuestionsRenderer questions={questions} onSave={handleSaveAnswers} />;
}
