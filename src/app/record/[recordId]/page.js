'use client';

import { useEffect, useState } from 'react';
import { Formik, Form, Field } from 'formik';
import moment from 'moment-jalaali';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import 'react-multi-date-picker/styles/colors/purple.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useParams, useRouter,  useSearchParams } from 'next/navigation';


const LOCAL_KEY = 'latest_forms';

const convertToEnglishNumbers = (str) =>
  str.replace(/[\u06F0-\u06F9]/g, (d) => d.charCodeAt(0) - 1776)
     .replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 1632);

export default function ProfileForm() {
  const [initialValues, setInitialValues] = useState({
    name: '',
    mobile: '',
    birth: '',
    is_male: 'true',  // حالا رشته است
  });

  const searchParams = useSearchParams();

  
  const [savedForms, setSavedForms] = useState([]);
  const router = useRouter();
  const params = useParams();
  const recordToken = searchParams.get('token');
  const recordId = params.recordId;

console.log("params:", params);
console.log("recordToken:", recordToken);


  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(LOCAL_KEY)) || [];
    // برای مقدار اولیه، اگر چیزی هست رشته بساز
    if (saved.length > 0) {
      const first = saved[0];
      setInitialValues({
        ...first,
        is_male: first.is_male ? 'true' : 'false',
        birth: first.birth ? moment(first.birth, 'YYYY-MM-DD').toDate() : '',
      });
    }
    setSavedForms(saved);
  }, []);

  const saveToLocalStorage = (newData) => {

    const filtered = savedForms.filter(
      (f) => f.mobile !== newData.mobile || f.name !== newData.name
    );
    const updated = [newData, ...filtered].slice(0, 3);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(updated));
    setSavedForms(updated);
  };

  const handleSubmit = async (values) => {
    const payload = {
      profile: {
        name: values.name,
        mobile: convertToEnglishNumbers(values.mobile),
        birth: moment(values.birth).format('YYYY-MM-DD'),
        is_male: values.is_male === 'true',
      },
    };

    saveToLocalStorage(payload.profile);
if (!recordId || !recordToken) {
  alert('شناسه نقشه یا توکن یافت نشد!');
  return;
}

    // TODO
const res = await fetch(`https://api.braintest.ir/v1/roadmap/${recordToken}`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(payload),
});

    if (res.ok) {
  alert('اطلاعات ثبت شد!');
router.push(`/record?token=${recordToken}`);
} else {
  alert('خطا در ارسال اطلاعات');
}
  };
  
  return (
    <div className="container mt-5" dir="rtl">
      {/* نمایش اطلاعات ذخیره‌شده */}
      {savedForms.length > 0 && (
        <div className="mb-4">
          <h5 className="text-muted mb-3">اطلاعات پروفایل ذخیره شده</h5>
          <div className="d-flex gap-3 flex-wrap">
            {savedForms.map((item, index) => (
              <div
                key={index}
                className="card p-3 border-primary"
                role="button"
                onClick={() => {
                  setInitialValues({
                    ...item,
                    is_male: item.is_male ? 'true' : 'false',
                    birth: item.birth ? moment(item.birth, 'YYYY-MM-DD').toDate() : '',
                  });
                }}
                style={{
                  minWidth: '200px',
                  background: 'linear-gradient(45deg, #f0f0ff, #e6e6ff)',
                }}
              >
                <strong>{item.name}</strong>
                <div className="text-muted small">{item.mobile}</div>
                <div>{moment(item.birth).format('jYYYY/jMM/jDD')}</div>
                <div>{item.is_male ? 'مرد' : 'زن'}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* فرم اصلی */}
      <div
        className="card shadow-lg p-4"
        style={{ background: 'linear-gradient(to right, #ffffff, #f2f2ff)' }}
      >
        <Formik initialValues={initialValues} enableReinitialize onSubmit={handleSubmit}>
          {({ setFieldValue, values }) => (
            <Form>
              <div className="mb-3">
                <label className="form-label">نام</label>
                <Field name="name" className="form-control" placeholder="مثلاً علیرضا" />
              </div>

              <div className="mb-3">
                <label className="form-label">شماره موبایل</label>
                <Field
                  name="mobile"
                  className="form-control"
                  placeholder="مثلاً ۰۹۱۲..."
                  onChange={(e) => setFieldValue('mobile', e.target.value.replace(/[^\d۰-۹٠-٩]/g, ''))}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">تاریخ تولد (شمسی)</label>
                <DatePicker
                  calendar={persian}
                  locale={persian_fa}
                  calendarPosition="bottom-right"
                  value={values.birth}
                  onChange={(date) => setFieldValue('birth', date?.toDate())}
                  className="purple"
                />
              </div>

              <div className="mb-3">
                <label className="form-label d-block">جنسیت</label>
                <div className="form-check form-check-inline">
                  <Field
                    type="radio"
                    name="is_male"
                    value="true"
                    as="input"
                    className="form-check-input"
                    checked={values.is_male === 'true'}
                  />
                  <label className="form-check-label">مرد</label>
                </div>
                <div className="form-check form-check-inline">
                  <Field
                    type="radio"
                    name="is_male"
                    value="false"
                    as="input"
                    className="form-check-input"
                    checked={values.is_male === 'false'}
                  />
                  <label className="form-check-label">زن</label>
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-100 mt-3">
                ثبت اطلاعات
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
