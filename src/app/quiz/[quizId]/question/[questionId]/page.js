'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import "@/app/quiz/[quizId]/question/[questionId]/question.css";

export default function QuestionPage() {
  const router = useRouter();
  const { quizId } = useParams();

  const [questions, setQuestions] = useState([]);
  const [htmlContent, setHtmlContent] = useState('');
  const [answers, setAnswers] = useState({});
  const [textAnswer, setTextAnswer] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const token = localStorage.getItem('quizToken');
        console.log('token:', token);

        const res = await fetch(`https://api.braintest.ir/v1/record/${token}/`);
        const contentType = res.headers.get('content-type');
        const text = await res.text();

        console.log('status:', res.status);
        console.log('content-type:', contentType);
        console.log('response text:', text);

        if (!res.ok) {
          throw new Error(`خطا از سرور: ${text}`);
        }

        if (contentType && contentType.includes('application/json')) {
          try {
            const data = JSON.parse(text);
            setQuestions(data.questions || []);
            setHtmlContent('');
          } catch (e) {
            console.error('خطا در پارس JSON:', e);
            Swal.fire({
              icon: 'error',
              title: 'خطا',
              text: 'پاسخ سرور قابل خواندن نیست.',
            });
            setQuestions([]);
            setHtmlContent('');
          }
        } else if (contentType && contentType.includes('text/html')) {
          console.warn('پاسخ HTML دریافت شد، ممکن است خطا باشد.');
          setHtmlContent(text);
          setQuestions([]);
          Swal.fire({
            icon: 'info',
            title: 'توجه',
            text: 'پاسخ سرور به صورت HTML دریافت شد و نمایش داده می‌شود.',
          });
        } else {
          console.warn('پاسخ با فرمت ناشناخته دریافت شد.');
          setQuestions([]);
          setHtmlContent('');
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'خطا',
          text: 'مشکلی در دریافت سوالات پیش آمده است.',
        });
        console.error(error);
        setQuestions([]);
        setHtmlContent('');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [quizId, router]);

  useEffect(() => {
    if (questions.length > 0 && questions[currentIndex]?.answer?.text !== true) {
      setTextAnswer('');
    }
  }, [currentIndex, questions]);

  useEffect(() => {
    if (!quizId || questions.length === 0) return;

    if (currentIndex >= questions.length) {
      const postData = async () => {
        try {
          const record = questions.map((q) => {
            const answer = answers[q.num];
            return typeof answer === 'number' ? answer : null;
          });

          if (!record.some((r) => r !== null)) {
            Swal.fire({
              icon: 'warning',
              title: 'هشدار',
              text: 'هیچ پاسخ معتبری برای ارسال وجود ندارد.',
            });
            return;
          }

          const token = localStorage.getItem('quizToken');
          if (!token) throw new Error('توکن آزمون یافت نشد.');

          const res = await fetch(`https://api.braintest.ir/v1/record/${token}/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({ record }),
          });

          if (!res.ok) {
            const errorText = await res.text();
            throw new Error(`خطا در ذخیره آزمون: ${errorText}`);
          }

          Swal.fire({
            icon: 'success',
            title: 'آزمون ثبت شد',
            text: `اگر خودتون برگزارکننده هستید در پنل خود مشاهده کنید در غیر این‌صورت از برگزار کننده آزمون پیگیری کنید.`,
            confirmButtonText: 'مشاهده نتیجه',
          }).then(() => {
            router.push(`/quiz/${quizId}/result`);
          });
        } catch (error) {
          Swal.fire({
            icon: 'error',
            title: 'خطا در ثبت آزمون',
            text: 'مشکلی در ارسال داده‌ها رخ داد. لطفاً دوباره تلاش کنید.',
          });
          console.error('Error:', error);
        }
      };

      postData();
    }
  }, [currentIndex, questions, answers, router, quizId]);


    useEffect(() => {
  if (!htmlContent) return; // TODO -> 

  // اول jQuery رو لود می‌کنیم
  const loadJquery = document.createElement('script');
  loadJquery.src = "https://code.jquery.com/jquery-3.6.0.min.js";
  loadJquery.onload = () => {
    const container = document.getElementById('html-container');
    if (!container) return;

    // بعدش اسکریپت‌های داخل HTML رو اجرا می‌کنیم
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



  const handleAnswerChoice = (id) => {
    setAnswers((prev) => ({ ...prev, [questions[currentIndex].num]: id }));
    setCurrentIndex((prev) => prev + 1);
  };

  const handleAnswerText = () => {
    if (!textAnswer.trim()) return;
    setAnswers((prev) => ({ ...prev, [questions[currentIndex].num]: 1 }));
    setCurrentIndex((prev) => prev + 1);
  };

  if (loading) return <div>در حال بارگذاری سوالات...</div>;

   if (htmlContent) {

  return (

    <div

      id="html-container"

      className="container mt-4"

      dangerouslySetInnerHTML={{ __html: htmlContent }}

      style={{ direction: 'rtl' }}

    />

  );

}

  if (!questions.length) return <div>سوالی یافت نشد.</div>;

  if (currentIndex >= questions.length) return null;

  const currentQuestion = questions[currentIndex];
  const hasAudio = !!currentQuestion.question.audio;
  const hasVideo = !!currentQuestion.question.video;

  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3" dir="rtl">
      <div className="card rounded-4 p-4 w-100 text-end" style={{ maxWidth: '600px', background: '#fff' }}>
        <h2 className="text-center mb-3 fw-bold text-primary">سوال {currentQuestion.num}</h2>
        <p className="text-center fs-5 mb-4">{currentQuestion.question.text}</p>

        {hasAudio && (
          <audio controls className="w-100 my-3">
            <source src={currentQuestion.question.audio} type="audio/mpeg" />
            مرورگر شما از پخش صوت پشتیبانی نمی‌کند.
          </audio>
        )}

        {hasVideo && (
          <video controls className="w-100 my-3" style={{ maxHeight: '400px' }}>
            <source src={currentQuestion.question.video} type="video/mp4" />
            مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
          </video>
        )}

        {currentQuestion.answer.text === true ? (
          <>
            <textarea
              rows={1}
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              onInput={(e) => {
                const target = e.target;
                target.style.height = 'auto';
                target.style.height = `${target.scrollHeight}px`;
              }}
              className="form-control text-end rounded-4 shadow-sm border border-2 border-light-subtle"
              placeholder="پاسخ خود را وارد کنید..."
              style={{
                resize: 'none',
                overflow: 'hidden',
                fontSize: '1rem',
                padding: '12px 16px',
                lineHeight: 1.8,
                minHeight: '45px',
                maxHeight: '250px',
              }}
            />
            <div className="d-flex justify-content-between mt-4">
              {currentIndex > 0 && (
                <button
                  className="btn custom-prev-btn px-4 py-2 rounded-pill d-flex justify-content-center mx-auto fw-semibold shadow-sm "
                  onClick={() => setCurrentIndex((prev) => prev - 1)}
                >
                  سوال قبلی
                </button>
              )}
              <button
                className="btn btn-primary px-5 py-2 rounded-pill fw-semibold shadow-sm"
                onClick={handleAnswerText}
                disabled={!textAnswer.trim()}
              >
                ادامه
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="d-grid gap-3">
              {currentQuestion.answer.options.map((opt) => (
                <button
                  key={opt.id}
                  className="btn text-end fw-semibold rounded-3 btn-outline-secondary custom-option-btn"
                  onClick={() => handleAnswerChoice(opt.id)}
                >
                  {opt.text}
                </button>
              ))}
            </div>
            <div className="mt-3 d-flex justify-content-start">
              {currentIndex > 0 && (
                <button
                  className="btn custom-prev-btn px-4 py-2 rounded-pill fw-semibold shadow-sm"
                  onClick={() => setCurrentIndex((prev) => prev - 1)}
                >
                  سوال قبلی
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}