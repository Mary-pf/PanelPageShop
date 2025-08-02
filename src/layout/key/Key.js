"use client";

import React, { useState, useEffect } from "react";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
import axios from 'axios';
import Swal from 'sweetalert2';

const API_BASE = "https://api.braintest.ir/v1";

const Key = () => {
  const { hideLoader } = useLoading();
  const router = useRouter();
  const [walletBalance, setWalletBalance] = useState(null);

  const fetchWallet = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) return;
    try {
      const res = await axios.get(`${API_BASE}/auth/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWalletBalance(res.data.wallet || 0);
    } catch (err) {
      console.error("خطا در دریافت موجودی کیف پول:", err);
      setWalletBalance(0);
    }
  };

  useEffect(() => {
    hideLoader();
    fetchWallet();
  }, []);

  const packages = [
    { id: 1, name: "بسته ۱۰ تایی", price: 40000, image: "/images/Key-1.png" },
    { id: 2, name: "بسته ۵۰ تایی", price: 187000, image: "/images/Key-2.png" },
    { id: 3, name: "بسته 100 تایی", price: 350000, image: "/images/Key-3.png" },
    { id: 4, name: "بسته 200 تایی", price: 650000, image: "/images/Key-4.png" },
    { id: 5, name: "بسته 500 تایی", price: 1500000, image: "/images/Key-5.png" },
  ];

  const toPersianNumber = (num) => {
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
    return num.toLocaleString("en-US").replace(/\d/g, (d) => persianDigits[d]);
  };

  const handlePurchase = async (pkg) => {
    const confirmResult = await 
    Swal.fire({
      title: 'تأیید خرید',
      html: `آیا مایل هستید <strong>${pkg.name}</strong> را به قیمت <span style="color:#f39c12">${pkg.price.toLocaleString()} تومان</span> از کیف پول خود خریداری کنید؟`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'بله، خرید شود',
      cancelButtonText: 'انصراف',
      background: '#2c3e50',
      color: '#ecf0f1',
      confirmButtonColor: '#27ae60',
      cancelButtonColor: '#c0392b',
    });
    if (!confirmResult.isConfirmed) return;

    if (walletBalance === null) await fetchWallet();

    if (walletBalance >= pkg.price) {
      try {
        const token = localStorage.getItem("loginToken");
        await axios.post(
          `${API_BASE}/wallet/deduct`,
          { amount: pkg.price, item: `key-${pkg.id}` },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        await Swal.fire({
          title: 'موفقیت!',
          text: 'خرید با موفقیت انجام شد.',
          icon: 'success',
          background: '#2c3e50',
          color: '#ecf0f1',
          confirmButtonText: 'باشه',
          confirmButtonColor: '#27ae60',
        });
        fetchWallet();
      } catch (error) {
        console.error("خطا در پرداخت از کیف پول:", error);
        await Swal.fire({
          title: 'خطا!',
          text: 'پرداخت با خطا مواجه شد. دوباره تلاش کنید.',
          icon: 'error',
          background: '#2c3e50',
          color: '#ecf0f1',
          confirmButtonText: 'باشه',
          confirmButtonColor: '#c0392b',
        });
      }
    } else {
      const deficit = pkg.price - (walletBalance || 0);
      const topupResult = await Swal.fire({
        title: 'موجودی ناکافی',
        html: `کیف پول شما کافی نیست.<br>برای شارژ به میزان <strong style="color:#f39c12">${deficit.toLocaleString()}</strong> تومان منتقل می‌شوید؟`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'شارژ اکنون',
        cancelButtonText: 'بعدا',
        background: '#2c3e50',
        color: '#ecf0f1',
        confirmButtonColor: '#3498db',
        cancelButtonColor: '#7f8c8d',
      });
      if (topupResult.isConfirmed) router.push(`/wallet?topupAmount=${deficit}`);
    }
  };

  return (
    <div className="container my-4" dir="rtl">
      <h2 className="text1 text-center">خرید کلید</h2>
      {/* <p className="text-center">موجودی کیف پول شما: {walletBalance !== null ? toPersianNumber(walletBalance) : '…'} تومان</p> */}
      <div className="row g-4 mb-4">
        {packages.map((pkg) => (
          <div key={pkg.id} className="col-md-4 col-sm-6">
            <div className="card bg-color h-100 text-center d-flex flex-column align-items-center justify-content-center">
              <img loading="lazy" src={pkg.image} alt={pkg.name} className="card-img-top my-3 img-fluid rounded-circle" style={{ width: 80, height: 80, objectFit: "contain" }} />
              <div className="card-body">
                <h5 className="card-title">{pkg.name}</h5>
                <p className="text-gradient fw-bold">{toPersianNumber(pkg.price)} تومان</p>
                <button className="btn btn-gradient mt-2 w-100" onClick={() => handlePurchase(pkg)}>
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
