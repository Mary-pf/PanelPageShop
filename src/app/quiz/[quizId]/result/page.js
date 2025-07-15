'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import moment from 'moment-jalaali';
import axios from '@/lib/axiosInstance';

const API_TOKEN = "0d134d40-99f1-4676-b794-04524f3b771f";

export default function ResultPage() {
  const { quizId } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (quizId) {
  fetchResult();
}

async function fetchResult() {
  try {
    const res = await axios.get(`https://api.braintest.ir/v1/record/result/${quizId}/`, {
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
      },
    });
    setRecord(res.data);
  } catch (err) {
    setError(err?.response?.data?.message || 'خطا در دریافت اطلاعات آزمون');
  } finally {
    setLoading(false);
  }
}


    // if (quizId) fetchResult();
  }, [quizId]);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center">
        در حال بارگذاری نتیجه آزمون...
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center text-danger">
        خطا در دریافت نتیجه: {error}
      </div>
    );
  }

  const { profile, status, submit_on, test } = record;

  return (
    <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light px-3" dir="rtl">
      <div className="card p-4 shadow rounded-4" style={{ maxWidth: '500px', width: '100%' }}>
        <h2 className="text-center text-primary mb-4 fw-bold">نتیجه آزمون</h2>

        <ul className="list-group list-group-flush fs-5">
          <li className="list-group-item">
            <strong>نام:</strong> {profile.name}
          </li>
          <li className="list-group-item">
            <strong>موبایل:</strong> {profile.mobile}
          </li>
          <li className="list-group-item">
            <strong>سن:</strong> {profile.age} سال
          </li>
          <li className="list-group-item">
            <strong>جنسیت:</strong> {profile.is_male ? 'مرد' : 'زن'}
          </li>
          <li className="list-group-item">
            <strong>شناسه آزمون:</strong> {test.id}
          </li>
          <li className="list-group-item">
            <strong>وضعیت آزمون:</strong> {status}
          </li>
          <li className="list-group-item">
            <strong>تاریخ ثبت:</strong>{' '}
            {submit_on
              ? moment(submit_on).format('jYYYY/jMM/jDD [ساعت] HH:mm')
              : 'ثبت نشده'}
          </li>
        </ul>

        <div className="text-center mt-4">
          <button
            className="btn btn-outline-primary px-4 py-2 rounded-pill"
            onClick={() => window.location.href = '/'}
          >
            بازگشت به خانه
          </button>
        </div>
      </div>
    </div>
  );
}
