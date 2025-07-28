"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const API = "https://api.braintest.ir/v1/pay/invoice";

export default function InvoiceInfoForm() {
  const [formData, setFormData] = useState({
    is_legal_person: true,
    city: "",
    post_code: "",
    address: "",
    first_name: "",
    last_name: "",
    mobile: "",
    national_code: "",
    co_name: "",
    registration_code: "",
    national_id: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const res = await axios.get(`${API}/get-informations`);
        const data = res.data.data;
        if (data?.official_information) {
          setFormData({ ...formData, ...data.official_information });
        }
      } catch (err) {
        console.error("خطا در دریافت اطلاعات:", err);
      }
    };
    fetchInfo();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/complete-informations`, formData);
      alert("✅ اطلاعات با موفقیت ثبت شد.");
      console.log(res.data);
    } catch (err) {
      console.error("❌ خطا در ارسال:", err);
      alert("❌ خطا در ارسال اطلاعات.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="mb-4 text-center">فرم ثبت اطلاعات فاکتور رسمی</h2>
      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-6">
          <label className="form-label">شهر</label>
          <input
            type="text"
            className="form-control"
            name="city"
            value={formData.city}
            onChange={handleChange}
            required
          />
        </div>
        <div className="col-md-6">
          <label className="form-label">کد پستی (۱۰ رقمی)</label>
          <input
            type="text"
            className="form-control"
            name="post_code"
            value={formData.post_code}
            onChange={handleChange}
            pattern="\d{10}"
            required
          />
        </div>
        <div className="col-12">
          <label className="form-label">آدرس</label>
          <input
            type="text"
            className="form-control"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
          />
        </div>

        {formData.is_legal_person ? (
          <>
            <div className="col-md-6">
              <label className="form-label">نام شرکت</label>
              <input
                type="text"
                className="form-control"
                name="co_name"
                value={formData.co_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">شماره ثبت (حداکثر 20 رقم)</label>
              <input
                type="text"
                className="form-control"
                name="registration_code"
                value={formData.registration_code}
                onChange={handleChange}
                maxLength="20"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">شناسه ملی (11 رقمی)</label>
              <input
                type="text"
                className="form-control"
                name="national_id"
                value={formData.national_id}
                onChange={handleChange}
                pattern="\d{11}"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">تلفن ثابت (12 رقمی)</label>
              <input
                type="text"
                className="form-control"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                pattern="\d{11,12}"
                required
              />
            </div>
          </>
        ) : (
          <>
            <div className="col-md-6">
              <label className="form-label">نام</label>
              <input
                type="text"
                className="form-control"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">نام خانوادگی</label>
              <input
                type="text"
                className="form-control"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">کد ملی (10 رقمی)</label>
              <input
                type="text"
                className="form-control"
                name="national_code"
                value={formData.national_code}
                onChange={handleChange}
                pattern="\d{10}"
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">شماره موبایل</label>
              <input
                type="text"
                className="form-control"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                pattern="09\d{9}"
                required
              />
            </div>
          </>
        )}

        <div className="col-12">
          <div className="form-check">
            <input
              className="form-check-input"
              type="checkbox"
              name="is_legal_person"
              checked={formData.is_legal_person}
              onChange={handleChange}
              id="legalCheck"
            />
            <label className="form-check-label" htmlFor="legalCheck">
              شخص حقوقی هستم (شرکت)
            </label>
          </div>
        </div>

        <div className="col-12 text-center">
          <button type="submit" className="btn btn-primary px-5" disabled={loading}>
            {loading ? "در حال ارسال..." : "ذخیره اطلاعات"}
          </button>
        </div>
      </form>
    </div>
  );
}
