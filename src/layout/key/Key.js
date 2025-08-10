"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

const API_BASE = "https://api.braintest.ir/v1";

const Key = () => {
  const { addToCart } = useCart();
  const router = useRouter();
  const [walletBalance, setWalletBalance] = useState(null);

  useEffect(() => {
    const fetchWallet = async () => {
      const token = localStorage.getItem("loginToken");
      if (!token) return;
      try {
        const res = await axios.get(`${API_BASE}/auth/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setWalletBalance(res.data.wallet || 0);
      } catch (error) {
        setWalletBalance(0);
      }
    };
    fetchWallet();
  }, []);

  const packages = [
    { id: 1, name: "بسته ۱۰ تایی", price: 40000, image: "/images/Key-1.png" },
    { id: 2, name: "بسته ۵۰ تایی", price: 187000, image: "/images/Key-2.png" },
    { id: 3, name: "بسته ۱۰۰ تایی", price: 350000, image: "/images/Key-3.png" },
    { id: 4, name: "بسته ۲۰۰ تایی", price: 650000, image: "/images/Key-4.png" },
    { id: 5, name: "بسته ۵۰۰ تایی", price: 1500000, image: "/images/Key-5.png" },
  ];

  const handlePurchase = async (pkg) => {
  try {
    const token = localStorage.getItem("loginToken");
    if (!token) return;

    await axios.post(
      `${API_BASE}/pay/cart/`,
      {
        handler_id: "wallet",
        data: {
          amount: pkg.price,
        },
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    addToCart({
      id: pkg.id,
      title: pkg.name,
      price: pkg.price,
      image: pkg.image, // اینجا عکس رو اضافه کردیم
    });

    router.push("/cart");

  } catch (err) {
    console.error("خطا در اضافه کردن کلید به سبد:", err);
  }
};



  return (
    <div className="container my-4" dir="rtl">
      <h2 className="text1 text-center">خرید کلید</h2>
      <div className="row g-4 mb-4">
        {packages.map((pkg) => (
          <div key={pkg.id} className="col-md-4 col-sm-6">
            <div className="card bg-color h-100 text-center d-flex flex-column align-items-center justify-content-center">
              <img
                loading="lazy"
                src={pkg.image}
                alt={pkg.name}
                className="card-img-top my-3 img-fluid rounded-circle"
                style={{ width: 80, height: 80, objectFit: "contain" }}
              />
              <div className="card-body">
                <h5 className="card-title">{pkg.name}</h5>
                <p className="text-gradient fw-bold">
                  {pkg.price.toLocaleString()} تومان
                </p>
                <button
                  className="btn btn-gradient mt-2 w-100"
                  onClick={() => handlePurchase(pkg)}
                >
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
