"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback, useRef } from "react";
import Swal from "sweetalert2";
import HTMLRenderer from "./components/HTMLRenderer";
import QuestionsRenderer from "./components/QuestionsRenderer";
import "@/app/quiz/[quizId]/question/[questionId]/question.css";
import axios from "axios";
import { useLoading } from "@/context/LoadingContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

function downloadJsonFile(obj, filename = "data.json") {
  if (typeof window === "undefined") return;
  const jsonStr = JSON.stringify(obj, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function QuestionPage() {
  const router = useRouter();
  const { quizId } = useParams();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
const hasDownloadedRef = useRef(false);
  const [questions, setQuestions] = useState([]);
  const [htmlContent, setHtmlContent] = useState("");
const [submitted, setSubmitted] = useState(false);
  const { showLoader, hideLoader } = useLoading();

  useEffect(() => {
    if (submitted) return;
    const fetchQuestions = async () => {
      if (!token) {
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: "توکن آزمون یافت نشد.",
        });
        return;
      }

      try {
        showLoader("در حال دریافت سوالات...");
        const target = `${API_BASE}/record/${token}/`;
        const res = await fetch(target);
        const contentType = res.headers.get("content-type") || "";
        const text = await res.text();

        if (!res.ok) throw new Error(`خطا از سرور: ${text}`);

        if (contentType.includes("application/json")) {
          const data = JSON.parse(text);
          setQuestions(data.questions || []);
          setHtmlContent("");
        } else if (contentType.includes("text/html")) {
          // برای HTML بهتره با window.location رفرش کنیم
          window.location.href = target;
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
        console.error(error);
        setQuestions([]);
        setHtmlContent("");
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: "مشکلی در دریافت سوالات پیش آمده است.",
        });
      } finally {
        hideLoader();
      }
    };

    fetchQuestions();
  }, [token, router, submitted]);

  // const handleSaveAnswers = useCallback(
  //   async (answers) => {
  //     if (!quizId) return;

  //     const record = questions.map((q) => {
  //       const ans = answers[q.num];
  //       return typeof ans === "number" ? ans : null;
  //     });

  //     if (!record.some((r) => r !== null)) {
  //       Swal.fire({
  //         icon: "warning",
  //         title: "هشدار",
  //         text: "هیچ پاسخ معتبری برای ارسال وجود ندارد.",
  //       });
  //       return;
  //     }

  //     if (!token) {
  //       Swal.fire({
  //         icon: "error",
  //         title: "خطا",
  //         text: "توکن آزمون یافت نشد.",
  //       });
  //       return;
  //     }

  //     try {
  //       showLoader("در حال ارسال پاسخ‌ها...");
  //       const res = await axios.post(`${API_BASE}/record/${token}/`, {
  //         record,
  //       });

  //       Swal.fire({
  //         icon: "success",
  //         title: "آزمون ثبت شد",
  //         text: "آزمون شما ثبت شد. برای مشاهده نتیجه به پنل خود مراجعه کنید.",
  //         showConfirmButton: true,
  //         confirmButtonText: "تایید",
  //       }).then(() => {
  //         const resultUrl = res?.data?.result_url;
  //         if (resultUrl) window.open(resultUrl, "_blank");
  //       });
  //     } catch (error) {
  //       console.error(error);
  //       const errorData = error.response?.data || { message: error.message };
  //       downloadJsonFile({ record, errors: errorData }, `${token}.bt`);
  //       Swal.fire({
  //         icon: "error",
  //         title: "خطا در ثبت آزمون",
  //         text: "فایل .bt دانلود شد و باید به پشتیبانی ارائه دهید.",
  //       });
  //     } finally {
  //       hideLoader();
  //     }
  //   },
  //   [quizId, questions, token, showLoader, hideLoader],
  // );

  const handleSaveAnswers = useCallback(
    async (answers) => {
      if (!quizId || submitted) return; // ✅ اگر قبلا ثبت شده، دوباره نره

      const record = questions.map((q) => {
        const ans = answers[q.num];
        return typeof ans === "number" ? ans : null;
      });

      if (!record.some((r) => r !== null)) {
        Swal.fire({
          icon: "warning",
          title: "هشدار",
          text: "هیچ پاسخ معتبری برای ارسال وجود ندارد.",
        });
        return;
      }

      if (!token) {
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: "توکن آزمون یافت نشد.",
        });
        return;
      }

      try {
        showLoader("در حال ارسال پاسخ‌ها...");
        const res = await axios.post(`${API_BASE}/record/${token}/`, {
          record,
        });

        Swal.fire({
          icon: "success",
          title: "آزمون ثبت شد",
          text: "آزمون شما ثبت شد. برای مشاهده نتیجه به پنل خود مراجعه کنید.",
          showConfirmButton: true,
          confirmButtonText: "تایید",
        }).then(() => {
          const resultUrl = res?.data?.result_url;
          if (resultUrl) {
            try {
              window.open(resultUrl, "_blank");
            } catch (e) {
              console.error("🚨 خطا در باز کردن لینک:", e);
            }
          }
          setSubmitted(true); // ✅ همینجا
        });
      } catch (error) {
  console.error("❌ Error while saving answers:", error);

  // فقط وقتی واقعا سرور خطا داده فایل دانلود بشه
  if (error.response?.status >= 400 && !hasDownloadedRef.current) {
    hasDownloadedRef.current = true;
    const errorData = error.response?.data || { message: error.message };
    downloadJsonFile({ record, errors: errorData }, `${token}.bt`);

    Swal.fire({
      icon: "error",
      title: "خطا در ثبت آزمون",
      text: "فایل .bt دانلود شد و باید به پشتیبانی ارائه دهید.",
    });
  }

  // ❌ دیگه throw نکن چون باعث اجرا شدن دوباره میشه
}
 finally {
        hideLoader();
      }
    },
    [quizId, questions, token, submitted, showLoader, hideLoader],
  );




  if (htmlContent) return <HTMLRenderer htmlContent={htmlContent} />;

  return <QuestionsRenderer questions={questions} onSave={handleSaveAnswers} />;
}
