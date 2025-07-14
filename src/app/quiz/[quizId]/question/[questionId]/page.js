'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';  // 👈 این خط رو اضافه کن

const sampleQuestion = {
  id: 1,
  text: 'سوال مورد نظر',
  options: ['HTML', 'CSS', 'JavaScript', 'Photoshop'],
  correctAnswer: 2,
};

export default function QuestionPage() {
  const router = useRouter();

  const handleSelect = (index) => {

    const nextQuestionId = sampleQuestion.id + 1;
    router.push(`/quiz/1/question/${nextQuestionId}`);
  };

  return (
    <div
      className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3"
      dir="rtl"
    >
<div
  className="card rounded-4 p-4 w-100 text-end"
  style={{
    maxWidth: '600px',
    background: '#fff',
    boxShadow: `10 8px 20px rgba(0,0,0,0.15),
                10 35px 40px rgba(0,0,0,0.1),
                10 20px 50px rgba(0,0,0,0.05)`
  }}
      >
        <h2 className="text-center mb-3 fw-bold text-primary">
          سوال {sampleQuestion.id}
        </h2>

        <p className="text-center fs-5 mb-4">{sampleQuestion.text}</p>

        <div className="d-grid gap-3">
          {sampleQuestion.options.map((opt, idx) => (
            <button
              key={idx}
              className="btn text-end fw-semibold rounded-3 btn-outline-secondary custom-option-btn"
              onClick={() => handleSelect(idx)}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="text-center mt-4">
          <button
            className="btn px-4 rounded-pill"
            style={{ borderColor: '#2c3e50', color: '#2c3e50' }}
          >
            سوال قبلی
          </button>
        </div>

        <style jsx>{`
          .custom-option-btn {
            border: 2px solid #ced4da;
            background-color: #fff;
            transition: all 0.2s ease-in-out;
          }
          .custom-option-btn:hover {
            background-color: #f0f9ff;
            border-color: #3498db;
            color: #0d6efd;
          }
        `}</style>
      </div>
    </div>
  );
}
