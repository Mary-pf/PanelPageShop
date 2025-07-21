'use client';

import { useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import DatePickerJalali from './DatePickerJalali';
import moment from 'moment-jalaali';
import { useQuiz } from '@/context/QuizContext';
import axios from 'axios';

const validateMobile = (mobile) => {
  const re = /^09\d{9}$/; // فرمت شماره موبایل ایران
  return re.test(mobile);
};

export default function AuthForm() {
const router = useRouter();
const searchParams = useSearchParams();
const params = useParams(); // اضافه شده برای گرفتن quizId

// دریافت پارامترهای recordToken و quizId از URL
const recordToken = searchParams.get('token'); // قبلاً اشتباه بود: 'recordToken'
const quizId = params.quizId; // از route گرفته می‌شه مثل /quiz/[quizId]

const { setQuestions } = useQuiz();

const [name, setName] = useState('');
const [mobile, setMobile] = useState('');
const [birthDate, setBirthDate] = useState('');
const [gender, setGender] = useState(null);
const [error, setError] = useState('');
const [loading, setLoading] = useState(false);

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
  if (!recordToken || !quizId) {
    setError('توکن آزمون یا شناسه آزمون یافت نشد.');
    return;
  }

  if (!name.trim() || !mobile.trim() || !birthDate || gender === null) {
    setError('لطفاً تمام فیلدها را پر کنید');
    return;
  }

  if (!validateMobile(mobile)) {
    setError('شماره موبایل معتبر نیست');
    return;
  }

  setError('');
  setLoading(true);

  const { age, birthISO } = calculateAge(birthDate);
  const userProfile = {
    name: name.trim(),
    mobile,
    birth: birthISO,
    is_male: gender,
    age,
  };

  try {
    // ذخیره اطلاعات کاربر در localStorage (اختیاری)
    localStorage.setItem('quizUserProfile', JSON.stringify(userProfile));

    // ارسال اطلاعات کاربر به API
    await axios.patch(`https://api.braintest.ir/v1/record/${recordToken}/`, userProfile);

    // هدایت به صفحه سوالات
    router.push(`/quiz/${quizId}/question/1?token=${recordToken}`);
  } catch (err) {
    setError(err.response?.data?.message || err.message || 'خطا در ارسال اطلاعات.');
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center bg-record px-3" dir="rtl">
      <div className="card shadow-lg rounded-4 p-4 w-100 text-end" style={{ maxWidth: '400px', background: '#fff' }}>
        <h2 className="text-center mb-4 fw-bold text-primary">اطلاعات آزمون</h2>

        <div className="mb-3">
          <label className="form-label fw-semibold">نام و نام خانوادگی</label>
          <input
            type="text"
            className="form-control text-end"
            value={name}
            onChange={e => setName(e.target.value)}
            // placeholder="مثلاً علیرضا رضایی"
            disabled={loading}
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
            // placeholder="مثلاً 09125698547"
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">تاریخ تولد</label>
          <div style={{ height: '44px', borderRadius: '8px', border: '2px solid #dee2e6', padding: 0 }}>
            <DatePickerJalali
              onChange={setBirthDate}
              inputClassName="form-control text-end border-0 px-3 py-2"
              style={{ border: 'none', height: '100%' }}
              disabled={loading}
            />
          </div>
        </div>

        <div className="mb-2">
          <label className="form-label fw-semibold">جنسیت</label>
        </div>

        <div className="mb-4 d-flex gap-2">
          <button
            className={`btn ${gender === true ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setGender(true)}
            disabled={loading}
          >
            مرد
          </button>
          <button
            className={`btn ${gender === false ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setGender(false)}
            disabled={loading}
          >
            زن
          </button>
        </div>

        {error && <div className="alert alert-danger text-center mb-2">{error}</div>}

        <button
          className="btn btn-success w-100 py-2"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'در حال ارسال...' : 'شروع آزمون'}
        </button>
      </div>
    </div>
  );
}