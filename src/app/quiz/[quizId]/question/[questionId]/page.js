'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

const API_TOKEN = "ee8467ce-0193-451e-af71-a2d6dbee05e6";

export default function QuestionPage() {
  const router = useRouter();
  const { quizId, questionId } = useParams();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [textAnswer, setTextAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const currentIndex = Number(questionId) - 1;

  useEffect(() => {
    async function load() {
      setLoading(true);
      const token = quizId || localStorage.getItem('quizToken');
      const res = await fetch(`https://api.braintest.ir/v1/record/${token}/`);
      const data = await res.json();
      setQuestions(data.questions || []);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (questions[currentIndex]?.answer?.text !== true) {
      setTextAnswer('');
    }
  }, [currentIndex, questions]);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center">
        در حال بارگذاری سوالات...
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center">
        سوالی برای نمایش وجود ندارد
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  const navigateTo = (nextIndex) => {
    if (nextIndex <= questions.length) {
      router.push(`/quiz/${quizId}/question/${nextIndex}`);
    } else {
      localStorage.setItem('quizAnswers', JSON.stringify(answers));
      router.push(`/quiz/${quizId}/result`);
    }
  };

  const handleAnswerChoice = (id) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.num]: id }));
    navigateTo(currentIndex + 2);
  };

  const handleAnswerText = () => {
    if (!textAnswer.trim()) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.num]: textAnswer.trim() }));
    navigateTo(currentIndex + 2);
  };

  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3" dir="rtl">
      <div className="card rounded-4 p-4 w-100 text-end" style={{ maxWidth: '600px', background: '#fff' }}>
        <h2 className="text-center mb-3 fw-bold text-primary">سوال {currentQuestion.num}</h2>
        <p className="text-center fs-5 mb-4">{currentQuestion.question.text}</p>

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
              style={{ resize: 'none', overflow: 'hidden', fontSize: '1rem', padding: '12px 16px', lineHeight: 1.8, minHeight: '45px', maxHeight: '250px' }}
            />
            <div className="d-flex justify-content-between mt-4">
              {currentIndex > 0 && (
                <button
                  className="btn custom-prev-btn px-4 py-2 rounded-pill d-flex justify-content-center fw-semibold shadow-sm "
                  onClick={() => navigateTo(currentIndex)}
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
                  onClick={() => navigateTo(currentIndex)}
                >
                  سوال قبلی
                </button>
              )}
            </div>
          </>
        )}

        <style jsx>{`
          .custom-option-btn { border: 2px solid #ced4da; background-color: #fff; transition: all 0.2s ease-in-out; }
          .custom-option-btn:hover { background-color: #f0f9ff; border-color: #3498db; color: #0d6efd; }
          .custom-prev-btn { border: 2px solid #2c3e50; color: #2c3e50; background-color: #fff; transition: all 0.3s ease-in-out; }
          .custom-prev-btn:hover { background-color: #2c3e50; color: #fff; }
        `}</style>
      </div>
    </div>
  );
}
