"use client";

import { useState, useEffect } from "react";

export default function QuestionsRenderer({ questions, onSave }) {
  const [answers, setAnswers] = useState({});
  const [textAnswer, setTextAnswer] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  // پاک کردن یا پر کردن متن پاسخ هنگام تغییر سوال
  useEffect(() => {
    const q = questions[currentIndex];
    if (!q) return;

    if (q.answer?.text === true) {
      // اگر سوال تشریحی است، پاسخ قبلی را برگردان داخل textAnswer
      setTextAnswer(answers[q.num] || "");
    } else {
      setTextAnswer("");
    }
  }, [currentIndex, questions, answers]);

  const handleAnswerChoice = (id) => {
    setAnswers((prev) => ({ ...prev, [questions[currentIndex].num]: id }));
    setCurrentIndex((prev) => prev + 1);
  };

  const handleAnswerText = () => {
    const value = textAnswer.trim();
    if (!value) return;
    setAnswers((prev) => ({
      ...prev,
      [questions[currentIndex].num]: value,
    }));
    setTextAnswer("");
    setCurrentIndex((prev) => prev + 1);
  };

  useEffect(() => {
    const q = questions[currentIndex];
    if (!q) return;

    // فقط برای تشریحی مقدار textAnswer رو ست کن
    if (q.answer?.text) {
      setTextAnswer(answers[q.num] || "");
    } else {
      setTextAnswer(""); // برای سوال گزینه‌ای حتما پاک کن
    }
  }, [currentIndex, questions, answers]);

  // useEffect(() => {
  //   if (currentIndex >= questions.length && questions.length > 0) {
  //     onSave(answers);
  //   }
  // }, [currentIndex, questions.length, answers, onSave]);
  useEffect(() => {
    if (currentIndex >= questions.length && questions.length > 0) {
      onSave(answers);
    }
  }, [currentIndex, questions.length]);

  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   if (!questions.length) return;

  //   setLoading(true); // شروع لودینگ

  //   // جمع‌آوری همه src ها: سوال‌ها + گزینه‌ها
  //   const allImages = [];

  //   questions.forEach((q) => {
  //     if (q.question.image) {
  //       allImages.push("https://analyst.braintest.ir" + q.question.image);
  //     }

  //     if (q.answer?.options) {
  //       q.answer.options.forEach((opt) => {
  //         if (opt.image) {
  //           allImages.push("https://analyst.braintest.ir" + opt.image);
  //         }
  //       });
  //     }
  //   });

  //   if (allImages.length === 0) {
  //     setLoading(false);
  //     return;
  //   }

  //   let loadedCount = 0;

  //   allImages.forEach((src) => {
  //     const img = new Image();
  //     img.src = src;
  //     img.onload = img.onerror = () => {
  //       // حتی اگر خطا شد هم شمارش کنیم
  //       loadedCount++;
  //       if (loadedCount === allImages.length) {
  //         setLoading(false); // همه تصاویر preload شدند
  //       }
  //     };
  //   });
  // }, [questions]);

  if (!questions.length) return <div>سوالی یافت نشد.</div>;
  if (currentIndex >= questions.length) return <div>آزمون به پایان رسید.</div>;

  const currentQuestion = questions[currentIndex];
  const hasAudio = !!currentQuestion.question.audio;
  const hasVideo = !!currentQuestion.question.video;
  const hasImage = !!currentQuestion.question.image;

  // if (loading) {
  //   return (
  //     <div className="d-flex justify-content-center align-items-center min-vh-100">
  //       در حال بارگذاری سوالات...
  //     </div>
  //   );
  // }

  return (
    <div
      className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3"
      dir="rtl"
    >
      <div
        className="card rounded-4 p-4 w-100 text-end position-relative"
        style={{ maxWidth: "600px", background: "#fff" }}
      >
        {/* Progress Bar */}
        <div className="mb-4">
          <div
            className="progress rounded-pill"
            style={{ height: "8px", overflow: "hidden" }}
          >
            <div
              className="progress-bar bg-primary"
              role="progressbar"
              style={{
                width: `${(currentIndex / questions.length) * 100}%`,
                transition: "width 0.4s ease",
              }}
              aria-valuenow={currentIndex}
              aria-valuemin="0"
              aria-valuemax={questions.length}
            />
          </div>
        </div>

        {/* شماره سوال */}
        <div className="d-flex justify-content-center align-items-center mb-3">
          <div
            style={{
              width: "38px",
              height: "38px",
              marginLeft: "6px",
              borderRadius: "50%",
              background: "linear-gradient(45deg,#4f46e5,#3b82f6)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              fontSize: "1.1rem",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              transition: "transform 0.3s ease",
            }}
          >
            {currentIndex + 1}
          </div>
          <div className="ms-2 align-self-center text-muted fs-6">
            از {questions.length} سوال
          </div>
        </div>

        <h2 className="text-center mb-3 fw-bold text-primary">
          {currentQuestion.question.title || `سوال ${currentQuestion.num}`}
        </h2>
        <p className="text-center fs-5 mb-4">{currentQuestion.question.text}</p>

        {hasImage && (
          <img
            src={
              "https://analyst.braintest.ir" + currentQuestion.question.image
            }
            alt="question"
            className="w-100 my-3 rounded"
            style={{ maxHeight: "200px", objectFit: "contain" }}
            key={currentQuestion.question.image}
            loading="eager"
          />
        )}

        {hasAudio && (
          <audio
            controls
            className="w-100 my-3"
            key={currentQuestion.question.audio}
            preload="auto"
          >
            <source
              src={
                "https://analyst.braintest.ir" + currentQuestion.question.audio
              }
              type={
                currentQuestion.question.audio?.endsWith(".mp3")
                  ? "audio/mpeg"
                  : "audio/wav"
              }
            />
            مرورگر شما از پخش صوت پشتیبانی نمی‌کند.
          </audio>
        )}

        {hasVideo && (
          <video controls className="w-100 my-3" style={{ maxHeight: "400px" }}>
            <source
              src={
                "https://analyst.braintest.ir" + currentQuestion.question.video
              }
              type="video/mp4"
            />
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
              {/* گزینه‌ها */}
              {currentQuestion.answer?.options && (
                <div
                  className="gap-3"
                  style={{
                    display: "grid",
                    width: "100%",
                    gap: "16px",
                    // بررسی تصویری بودن گزینه‌ها
                    gridTemplateColumns: (() => {
                      const images = currentQuestion.answer.options.filter(
                        (o) => o.image,
                      );
                      if (images.length === 0) return "1fr"; // متنی → تک ستونه
                      if (images.length % 2 === 0) return "repeat(2, 1fr)"; // زوج → دو ستونه
                      if (images.length % 2 !== 0) return "1fr 1fr"; // فرد → دو ستونه، با trick پایین
                    })(),
                    justifyItems: "center",
                  }}
                >
                  {currentQuestion.answer.options.map((opt, index, arr) => {
                    const isSelected = answers[currentQuestion.num] === opt.id;
                    const images = arr.filter((o) => o.image);
                    const isLastOddImage =
                      images.length % 2 !== 0 &&
                      opt.image &&
                      images[images.length - 1].id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        className={`btn rounded-3 py-2 d-flex justify-content-center align-items-center ${
                          isSelected
                            ? "btn-primary text-white"
                            : "btn-outline-secondary"
                        }`}
                        onClick={() => handleAnswerChoice(opt.id)}
                        style={{
                          width: "100%",
                          gridColumn: isLastOddImage ? "1 / -1" : undefined, // آخری وسط وقتی فرد
                        }}
                      >
                        {opt.image && (
                          <img
                            src={"https://analyst.braintest.ir" + opt.image}
                            alt="option"
                            style={{
                              maxHeight: "80px",
                              maxWidth: "80px",
                              objectFit: "contain",
                              marginRight: opt.text ? "10px" : "0",
                            }}
                            loading="eager"
                          />
                        )}
                        {opt.text && (
                          <span className="d-flex justify-content-end me-3">
                            {opt.text}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* پاسخ تشریحی */}
              {currentQuestion.answer?.text && (
                <div className="mt-3">
                  <textarea
                    className="form-control"
                    rows="4"
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder="پاسخ خود را بنویسید..."
                  />
                  <button
                    className="btn btn-primary mt-3 w-100"
                    onClick={handleAnswerText}
                  >
                    ثبت پاسخ
                  </button>
                </div>
              )}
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
