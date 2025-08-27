'use client';

import Link from "next/link";
import { useState } from "react";

const OrderSummary = ({ cartItems, totalPrice }) => {
  const [discountCode, setDiscountCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [useWallet, setUseWallet] = useState(false);
  const walletBalance = 300000;

  const handleApplyDiscount = () => {
    if (discountCode === "OFF10") {
      const discount = totalPrice * 0.1;
      setDiscountAmount(discount);
    } else {
      setDiscountAmount(0);
      alert("کد تخفیف نامعتبر است");
    }
  };

  const finalTotal = Math.max(totalPrice - discountAmount, 0);
  const walletUsed = useWallet ? Math.min(walletBalance, finalTotal) : 0;
  const payableAmount = finalTotal - walletUsed;

  return (
    <div className="col-lg-4">
      <div className="card shadow-sm p-3">
        <h5 className="mb-3">مجموع هزینه سفارش</h5>

        <ul className="list-group mb-3">
          {cartItems.map((item) => (
            <li
              key={item.id}
              className="list-group-item d-flex justify-content-between"
            >
              <span>
                {item.title} × {item.quantity}
              </span>
              <span>{(item.price * item.quantity).toLocaleString()} تومان</span>
            </li>
          ))}

          <li className="list-group-item d-flex justify-content-between">
            <span>هزینه ارسال</span>
            <span>۰ تومان</span>
          </li>

          {discountAmount > 0 && (
            <li className="list-group-item d-flex justify-content-between text-success">
              <span>تخفیف</span>
              <span>{discountAmount.toLocaleString()} تومان</span>
            </li>
          )}

          {useWallet && (
            <li className="list-group-item d-flex justify-content-between text-info">
              <span>پرداخت از کیف پول</span>
              <span>{walletUsed.toLocaleString()} تومان</span>
            </li>
          )}

          <li className="list-group-item d-flex justify-content-between fw-bold">
            <span>مبلغ قابل پرداخت</span>
            <span>{payableAmount.toLocaleString()} تومان</span>
          </li>
        </ul>

        {/* فیلد کد تخفیف */}
        <div className="mb-3">
          <label htmlFor="discount" className="form-label">
            کد تخفیف
          </label>
          <div className="input-group">
            <input
              type="text"
              id="discount"
              className="form-control"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
            />
            <button
              className="btn btn-outline-primary"
              onClick={handleApplyDiscount}
            >
              اعمال
            </button>
          </div>
        </div>

        {/* پرداخت از کیف پول */}
        <div className="form-check mb-3">
          <input
            className="form-check-input"
            type="checkbox"
            id="useWallet"
            checked={useWallet}
            onChange={() => setUseWallet(!useWallet)}
          />
          <label className="form-check-label" htmlFor="useWallet">
            پرداخت از کیف پول (موجودی: {walletBalance.toLocaleString()} تومان)
          </label>
        </div>

        <Link href="/checkout" className="btn btn-success w-100">
          تسویه حساب
        </Link>
      </div>
    </div>
  );
};

export default OrderSummary;
