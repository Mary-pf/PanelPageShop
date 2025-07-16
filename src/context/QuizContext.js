'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const QuizContext = createContext();

export function QuizProvider({ children }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  // لود سوالات از localStorage هنگام بارگذاری context (هیدراته کردن)
  useEffect(() => {
    const savedQuestions = localStorage.getItem('quizQuestions');
    if (savedQuestions) {
      setQuestions(JSON.parse(savedQuestions));
    }
    const savedAnswers = localStorage.getItem('quizAnswers');
    if (savedAnswers) {
      setAnswers(JSON.parse(savedAnswers));
    }
  }, []);

  // ذخیره سوالات در localStorage هنگام تغییر سوالات
  useEffect(() => {
    if (questions.length > 0) {
      localStorage.setItem('quizQuestions', JSON.stringify(questions));
    }
  }, [questions]);

  // ذخیره جواب‌ها در localStorage هنگام تغییر answers
  useEffect(() => {
    localStorage.setItem('quizAnswers', JSON.stringify(answers));
  }, [answers]);

  return (
    <QuizContext.Provider value={{ questions, setQuestions, answers, setAnswers }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) throw new Error('useQuiz must be used within QuizProvider');
  return context;
}