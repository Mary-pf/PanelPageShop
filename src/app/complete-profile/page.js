"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import "@/app/complete-profile/complete.css";

export default function CompleteProfile() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [clinics, setClinics] = useState([]);
  const [formData, setFormData] = useState({
    clinicId: "",
    name: "",
    address: "",
  });

  const [errors, setErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({}); // فقط برای آدرس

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
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name === "address") {
      setTouchedFields((prev) => ({ ...prev, address: true }));

      if (!formData.address.trim()) {
        setErrors((prev) => ({
          ...prev,
          address: "آدرس را وارد کنید.",
        }));
      } else {
        setErrors((prev) => {
          const { address, ...rest } = prev;
          return rest;
        });
      }
    }
  };

  const handleNext = () => {
    if (step === 1 && !formData.clinicId.trim()) {
      alert("کلینیک را انتخاب کنید.");
      return;
    }
    if (step === 2 && !formData.name.trim()) {
      alert("نام را وارد کنید.");
      return;
    }
    setStep((prev) => Math.min(prev + 1, 3));
  };

  const handlePrev = () => setStep((prev) => Math.max(prev - 1, 1));

  const validateForm = () => {
    const newErrors = {};
    if (!formData.clinicId.trim()) newErrors.clinicId = "کلینیک را انتخاب کنید.";
    if (!formData.name.trim()) newErrors.name = "نام را وارد کنید.";
    if (!formData.address.trim()) newErrors.address = "آدرس را وارد کنید.";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const tokenData = JSON.parse(localStorage.getItem("loginToken"));
      console.log(tokenData);
      console.log(tokenData.token);
      // var asdhadkjahdajd=JSON.parse(tokenData);
      // console.log(JSON.parse(tokenData));
      // console.log(asdhadkjahdajd);
      
      const token = tokenData.token;
      console.log(token);
      
      if (!token) {
        alert("توکن یافت نشد. لطفاً دوباره وارد شوید.");
        router.push("/");
        return;
      }

      const payload = {
        name: formData.name,
        category: Number(formData.clinicId),
        address: formData.address || null,
      };

      console.log(payload);
      
      const response = await axios.put(
        "https://api.braintest.ir/v1/auth",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log(response);
      
      if (response.status === 200 || response.status === 201) {
        router.push("/dashboard");
      } else {
        alert("خطا در ثبت اطلاعات، لطفاً دوباره تلاش کنید.");
      }
    } catch (error) {
      console.error("❌ خطا در ارسال:", error.response?.data || error.message);
      alert(error.response?.data?.detail || "خطا در ارسال اطلاعات");
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <label>کلینیک:</label>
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
              onChange={handleChange}
            />
            {errors.name && <div className="error my-2 pb-2">{errors.name}</div>}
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
    }
  };

  return (
    <div className="oval-bg">
      <div className="background-shape1" />
      <div className="background-shape2" />

      <form onSubmit={handleSubmit} className="oval-form">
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
              قبلی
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
            <button type="submit" className="btn-oval success">
              ثبت نهایی
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
