'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as Yup from "yup";
import axios from "axios";
import "@/app/complete-profile/complete.css";
import { useLoading } from "@/context/LoadingContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
export default function CompleteProfile() {
  const router = useRouter();

  const forbiddenWords = ["کلینیک", "موسسه", "پایگاه"];
  const validationSchema = Yup.object({
    fullName: Yup.string()
      .required("وارد کردن نام الزامی است")
      .matches(/^[\u0600-\u06FF\s]+$/, "فقط حروف فارسی بدون عدد مجاز است")
      .test(
        "no-numbers",
        "نام نمی‌تواند شامل عدد فارسی یا انگلیسی باشد",
        (value) => !/[0-9۰-۹]/.test(value),
      )
      .test(
        "no-forbidden-words",
        "نام نباید شامل واژه‌های غیرمجاز مانند «کلینیک» باشد",
        (value) => !forbiddenWords.some((w) => value?.includes(w)),
      ),
  });


  const [step, setStep] = useState(1);
  const [clinics, setClinics] = useState([]);
  const [formData, setFormData] = useState({
    clinicId: "",
    name: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
    const { showLoader } = useLoading();
  

  useEffect(() => {
    setClinics([
      { id: "0", name: "دیگر" },
      { id: "1", name: "کلینیک" },
      { id: "2", name: "مرکز مشاوره" },
      { id: "3", name: "روانشناس - روانپزشک" },
      { id: "4", name: "مدرسه - موسسه آموزشی" },
      { id: "5", name: "پایگاه سنجش" },
      { id: "6", name: "پژوهشگر" },
    ]);
  }, []);
  

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // clear error on change
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouchedFields((prev) => ({ ...prev, [name]: true }));

    if (name === "address" && !formData.address.trim()) {
      setErrors((prev) => ({ ...prev, address: "آدرس را وارد کنید." }));
    }
  };

  const handleNext = () => {
    if (step === 1 && !formData.clinicId) {
      setErrors((prev) => ({ ...prev, clinicId: "کلینیک را انتخاب کنید." }));
      return;
    }
    if (step === 2) {
      try {
        validationSchema.validateSync(
          { fullName: formData.name },
          { abortEarly: false }
        );
      } catch (err) {
        const newErrors = {};
        err.inner.forEach((e) => {
          if (e.path === "fullName") newErrors.name = e.message;
        });
        setErrors((prev) => ({ ...prev, ...newErrors }));
        return;
      }
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const handlePrev = () => {
    setStep((s) => Math.max(s - 1, 1));
  };

  const validateAll = () => {
    const newErrors = {};
    if (!formData.clinicId) newErrors.clinicId = "کلینیک را انتخاب کنید.";
    if (!formData.name.trim()) newErrors.name = "نام را وارد کنید.";
    if (!formData.address.trim()) newErrors.address = "آدرس را وارد کنید.";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // final Yup validation for name
    try {
      await validationSchema.validate(
        { fullName: formData.name },
        { abortEarly: false }
      );
    } catch (err) {
      const newErrors = {};
      err.inner.forEach((e) => {
        if (e.path === "fullName") newErrors.name = e.message;
      });
      setErrors((prev) => ({ ...prev, ...newErrors }));
      return;
    }

    // validate remaining fields
    const newErrors = validateAll();
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    const token = localStorage.getItem("loginToken");
    if (!token) {
      alert("توکن یافت نشد. لطفاً دوباره وارد شوید.");
      router.push("/");
      return;
    }

    try {
      const payload = {
        name: formData.name,
        category: Number(formData.clinicId),
        address: formData.address || null,
      };

      const response = await axios.put(
        `${API_BASE}/auth/`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        router.push("/dashboard");
      } else {
        alert("خطا در ثبت اطلاعات، لطفاً دوباره تلاش کنید.");
      }
    } catch (error) {
      console.error("❌ خطا در ارسال:", error.response?.data || error.message);
      alert(
        error.response?.data?.detail ||
          "خطا در ارسال اطلاعات، لطفاً مجدداً تلاش کنید."
      );
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <label>نوع کاربری خود را انتخاب کنید</label>
            <select
              name="clinicId"
              value={formData.clinicId}
              onChange={handleChange}
              className="oval-input"
            >
              <option value="">انتخاب کنید</option>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.clinicId && (
              <div className="error my-2 pb-2">{errors.clinicId}</div>
            )}
          </>
        );
      case 2:
        return (
          <>
            <label>نام:</label>
            <input
              type="text"
              name="name"
              className="oval-input"
              placeholder="نام شما"
              value={formData.name}
              onChange={(e) => {
                const filtered = e.target.value.replace(
                  /[^\u0600-\u06FF\s]/g,
                  "",
                );
                setFormData((prev) => ({ ...prev, name: filtered }));
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
            />
            {errors.name && (
              <div className="error my-2 pb-2">{errors.name}</div>
            )}
          </>
        );
      case 3:
        return (
          <>
            <label>آدرس:</label>
            <input
              type="text"
              name="address"
              className="oval-input"
              placeholder="آدرس شما"
              value={formData.address}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            {touchedFields.address && errors.address && (
              <div className="error my-2 pb-2">{errors.address}</div>
            )}
          </>
        );
      default:
        return null;
    }
  };

  
  useEffect(() => {
    const prevClass = document.body.className;
    document.body.classList.remove("light");
    document.body.classList.add("wrapper");
    return () => {
      document.body.className = prevClass;
    };
  }, []);


  
  return (
    <div className="page-wrapper">
    <div className="oval-bg">
      <div className="background-shape1" />
      <div className="background-shape2" />

      <form onSubmit={handleSubmit} className="oval-form" >
        <h2>ثبت اطلاعات</h2>
        {renderStep()}

        <div className="progress-bar-container">
          <div
            className="progress-bar-filled"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="oval-buttons">
          {step > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              className="btn-oval secondary"
            >
              مرحله قبلی
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-oval primary"
            >
              مرحله بعد
            </button>
          ) : (
            <button type="submit" className="btn-oval success" onClick={() => {
        showLoader("در حال ثبت اطلاعات ...");
    }}>
              ثبت نهایی
            </button>
          )}
        </div>
      </form>
    </div>
    </div>
  );
}
