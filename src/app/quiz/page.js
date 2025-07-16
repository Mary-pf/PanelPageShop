'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DatePickerJalali from './DatePickerJalali';
import moment from 'moment-jalaali';
import { useQuiz } from '@/context/QuizContext';

const RECORD_TOKEN = "ee8467ce-0193-451e-af71-a2d6dbee05e6";

export default function AuthForm() {
  const router = useRouter();
  const { setQuestions } = useQuiz();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState(null);
  const [error, setError] = useState('');

  const calculateAge = (birthDateStr) => {
    const birthMoment = moment(birthDateStr, 'jYYYY/jMM/jDD').format('YYYY-MM-DD');
    const birth = new Date(birthMoment);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return { age, birthISO: birthMoment };
  };

  const handleSubmit = async () => {
    if (!name.trim() || !mobile.trim() || !birthDate || gender === null) {
      setError('لطفاً تمام فیلدها را پر کنید');
      return;
    }
    setError('');

    const { age, birthISO } = calculateAge(birthDate);
    const userProfile = {
      name,
      mobile,
      birth: birthISO,
      is_male: gender,
      age,
    };

    localStorage.setItem('quizUserProfile', JSON.stringify(userProfile));
    localStorage.setItem('quizToken', RECORD_TOKEN);

    try {
      const res = await fetch(`https://api.braintest.ir/v1/record/${RECORD_TOKEN}/`);
      if (!res.ok) throw new Error('خطا در دریافت سوالات');
      const data = await res.json();

      setQuestions(data.questions || []);
      localStorage.setItem('quizQuestions', JSON.stringify(data.questions || []));

      router.push(`/quiz/${RECORD_TOKEN}/question/1`);
      // router.push(`/record/${RECORD_TOKEN}/question/1`);
    } catch (err) {
      console.error(err);
      setError('مشکلی در دریافت سوالات پیش آمده است.');
    }
  };

  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3" dir="rtl">
      <div className="card shadow-lg rounded-4 p-4 w-100 text-end" style={{ maxWidth: '400px', background: '#fff' }}>
        <h2 className="text-center mb-4 fw-bold text-primary">احراز هویت</h2>

        <div className="mb-3">
          <label className="form-label fw-semibold">نام و نام خانوادگی</label>
          <input
            type="text"
            className="form-control text-end"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="مثلاً علیرضا رضایی"
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">شماره موبایل</label>
          <input
            type="tel"
            className="form-control text-end"
            maxLength={11}
            value={mobile}
            onChange={e => setMobile(e.target.value)}
            placeholder="مثلاً 09125698547"
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">تاریخ تولد</label>
          <div style={{ height: '44px', borderRadius: '8px', border: '2px solid #dee2e6', padding: 0 }}>
            <DatePickerJalali
              onChange={setBirthDate}
              inputClassName="form-control text-end border-0 px-3 py-2"
              style={{ border: 'none', height: '100%' }}
            />
          </div>
        </div>

        <div className="mb-2">
          <label htmlFor="birthDate" className="form-label fw-semibold">جنسیت</label>
        </div>

        <div className="mb-4 d-flex gap-2">
          <button
            className={`btn ${gender === true ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setGender(true)}
          >مرد</button>
          <button
            className={`btn ${gender === false ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setGender(false)}
          >زن</button>
        </div>

        {error && <div className="alert alert-danger text-center mb-2">{error}</div>}

        <button
          className="btn btn-success w-100 py-2"
          onClick={handleSubmit}
        >
          شروع آزمون
        </button>
      </div>
    </div>
  );
}
