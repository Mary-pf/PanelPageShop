"use client";

import { useState, useEffect } from "react";

export default function QuestionsRenderer({ questions, onSave }) {
  const [answers, setAnswers] = useState({});
  const [textAnswer, setTextAnswer] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  // پاک کردن متن پاسخ هنگام تغییر سوال
  useEffect(() => {
    if (
      questions.length > 0 &&
      questions[currentIndex]?.answer?.text !== true
    ) {
      setTextAnswer("");
    }
  }, [currentIndex, questions]);

  const handleAnswerChoice = (id) => {
    setAnswers((prev) => ({ ...prev, [questions[currentIndex].num]: id }));
    setCurrentIndex((prev) => prev + 1);
  };

  const handleAnswerText = () => {
    if (!textAnswer.trim()) return;
    setAnswers((prev) => ({
      ...prev,
      [questions[currentIndex].num]: textAnswer,
    }));
    setCurrentIndex((prev) => prev + 1);
  };

  useEffect(() => {
    if (currentIndex >= questions.length && questions.length > 0) {
      onSave(answers);
    }
  }, [currentIndex, questions.length, answers, onSave]);

  if (!questions.length) return <div>سوالی یافت نشد.</div>;
  if (currentIndex >= questions.length) return <div>آزمون به پایان رسید.</div>;

  const currentQuestion = questions[currentIndex];
  const hasAudio = !!currentQuestion.question.audio;
  const hasVideo = !!currentQuestion.question.video;

  return (
    <div
      className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3"
      dir="rtl"
    >
      <div
        className="card rounded-4 p-4 w-100 text-end"
        style={{ maxWidth: "600px", background: "#fff" }}
      >
        <h2 className="text-center mb-3 fw-bold text-primary">
          سوال {currentQuestion.num}
        </h2>
        <p className="text-center fs-5 mb-4">{currentQuestion.question.text}</p>

        {hasAudio && (
          <audio controls className="w-100 my-3">
            <source src={currentQuestion.question.audio} type="audio/mpeg" />
            مرورگر شما از پخش صوت پشتیبانی نمی‌کند.
          </audio>
        )}

        {hasVideo && (
          <video controls className="w-100 my-3" style={{ maxHeight: "400px" }}>
            <source src={currentQuestion.question.video} type="video/mp4" />
            مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.
          </video>
        )}

        {currentQuestion.answer.text === true ? (
          <>
            <textarea
              rows={1}
              value={answers[currentQuestion.num] || textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              className="form-control text-end rounded-4 shadow-sm border border-2 border-light-subtle"
              placeholder="پاسخ خود را وارد کنید..."
              style={{
                resize: "none",
                overflow: "hidden",
                fontSize: "1rem",
                padding: "12px 16px",
                lineHeight: 1.8,
                minHeight: "45px",
                maxHeight: "250px",
              }}
            />
            <div className="d-flex justify-content-between mt-4">
              {currentIndex > 0 && (
                <button
                  className="btn custom-prev-btn px-4 py-2 rounded-pill mx-auto fw-semibold shadow-sm"
                  onClick={() => setCurrentIndex(currentIndex - 1)}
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
              {currentQuestion.answer.options.map((opt) => {
                const isSelected =
                  answers[currentQuestion.num] &&
                  answers[currentQuestion.num] === opt.id;
                return (
                  <button
                    key={opt.id}
                    className={`btn text-end fw-semibold rounded-3 custom-option-btn ${
                      isSelected
                        ? "btn-primary text-white px-3"
                        : "btn-outline-secondary"
                    }`}
                    onClick={() => handleAnswerChoice(opt.id)}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 d-flex justify-content-start">
              {currentIndex > 0 && (
                <button
                  className="btn custom-prev-btn px-4 py-2 rounded-pill fw-semibold shadow-sm"
                  onClick={() => setCurrentIndex(currentIndex - 1)}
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
