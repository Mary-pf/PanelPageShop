'use client';

// import { useBoughtTests } from '@/context/BoughtTestsContext';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import moment from 'moment-jalaali';
import { useBoughtTests } from '@/context/BoughtTestsContext';
import { useLoading } from '@/context/LoadingContext';


const Mycourses = () => {
  const { boughtTests, loading } = useBoughtTests();
  const router = useRouter();

      const { hideLoader } = useLoading();

  useEffect(() => {
    if (!loading && boughtTests.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "!هیچ آزمونی خریداری نشده",
        text: "برای مشاهده آزمون‌ها خرید آزمون  را کلیک کنید",
        confirmButtonText: "خرید آزمون",
        showCancelButton: true,
        cancelButtonText: "برگشت",
        reverseButtons: true,
        width: "390px",
        customClass: {
          title: "swal-title",
          popup: "swal-popup",
          confirmButton: "swal-confirm",
          cancelButton: "swal-cancel",
          htmlContainer: "swal-text",
        },
      }).then(({ isConfirmed }) => {
        if (isConfirmed) router.push("/shop");
      });
    }
  }, [loading, boughtTests]);

  useEffect(() => {
    hideLoader();
  }, []);

  if (loading) return <div className="text-center p-5">در حال بارگذاری آزمون‌ها...</div>;

  return (
    <div className="container">
      <h4 className="mb-4">آزمون‌های من</h4>

      {boughtTests.map((record) => (
        <div key={record.token} className="card p-3 mb-3 shadow-sm">
          <h5 className="text-primary">آزمون: {record.test.id}</h5>
          <p><strong>وضعیت:</strong> {record.status}</p>
          <p><strong>نام:</strong> {record.profile.name} — {record.profile.mobile}</p>
          <p><strong>تاریخ ثبت:</strong> {record.submit_on ? moment(record.submit_on).format("jYYYY/jMM/jDD HH:mm") : 'ثبت نشده'}</p>

          <button
            className="btn btn-outline-primary mt-2"
            onClick={() => {
              localStorage.setItem('quizToken', record.token);
              router.push(`/quiz/${record.token}/question/1`);
            }}
          >
            {record.status === 'تمام شده' ? 'مشاهده نتیجه' : 'شروع آزمون'}
          </button>
        </div>
      ))}
    </div>
  );
};

export default Mycourses;
