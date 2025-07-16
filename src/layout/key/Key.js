"use client";
import React, { useEffect } from "react";
import { useLoading } from "@/context/LoadingContext";


const Key = () => {
  const { hideLoader } = useLoading();
  
  
  const packages = [
    {
      id: 1,
      name: "بسته (۰, ۱۰) تایی",
      price: 40000,
      image: "/images/Key-1.png",
    },
    { id: 2, name: "بسته ۵۰ تایی", price: 187000, image: "/images/Key-2.png" },
    { id: 3, name: "بسته 100 تایی", price: 350000, image: "/images/Key-3.png" },
    { id: 4, name: "بسته 200 تایی", price: 650000, image: "/images/Key-4.png" },
    { id: 5, name: "بسته 500 تایی", price: 1500000, image: "/images/Key-5.png" },
  ];

  const toPersianNumber = (num) => {
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
    const formatted = Number(num).toLocaleString("en-US");
    return formatted.replace(/\d/g, (digit) => persianDigits[digit]);
  };

  const toPersianDigits = (str) => {
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
    return str.replace(/\d/g, (d) => persianDigits[d]);
  };

  const firstRow = packages.slice(0, 3);
  const secondRow = packages.slice(3);

  useEffect(() => {
    hideLoader();  // همین‌جا لودینگ رو مخفی کن
  }, []);

  return (
    <div className="container my-4" dir="rtl">
      <h2 className="text1 text-center"> خرید کلید 🛒</h2>

      <div className="row g-4 mb-4">
        {firstRow.map((item) => (
          <div key={item.id} className="col-md-4 col-sm-6">
            <div className="card bg-color h-100 text-center d-flex flex-column align-items-center justify-content-center">
              <img
                src={item.image}
                className="card-img-top my-3 img-fluid rounded-circle"
                alt={item.name}
                style={{ width: "80px", height: "80px", objectFit: "contain" }}
              />
              <div className="card-body">
                <h5 className="card-title">{toPersianDigits(item.name)}</h5>
                <p className="text-gradient fw-bold">
                  {toPersianNumber(item.price)} تومان
                </p>
                <button className="btn btn-gradient mt-2 w-100">
                  خرید با کیف پول
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 justify-content-center">
        {secondRow.map((item) => (
          <div key={item.id} className="col-md-4 col-sm-6">
            <div className="card bg-color h-100 text-center d-flex flex-column align-items-center justify-content-center">
              <img
                src={item.image}
                className="card-img-top my-3 img-fluid rounded-circle"
                alt={item.name}
                style={{ width: "80px", height: "80px", objectFit: "contain" }}
              />
              <div className="card-body">
                <h5 className="card-title">{toPersianDigits(item.name)}</h5>

                <p className="text-gradient fw-bold">
                  {toPersianNumber(item.price)} تومان
                </p>
                <button className="btn btn-gradient mt-2 w-100">
                  خرید با کیف پول
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Key;
