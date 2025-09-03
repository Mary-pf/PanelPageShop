"use client";

import React, { useEffect, useState } from "react";
import { FaPlus, FaMinus } from "react-icons/fa";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useCart } from "@/context/CartContext";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
const MySwal = withReactContent(Swal);

export default function CartControls({
  item,
  apiUrl = `${API_BASE}/pay/cart/`,
}) {
  const [quantity, setQuantity] = useState(0);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { addToCart, removeFromCart, updateQuantity } = useCart();

  useEffect(() => {
    const initial = item?.quantity ?? item?.handler_data?.count ?? 0;
    setQuantity(Number(initial) || 0);
    if (initial && initial > 0) setEditing(true);
  }, [item]);

  const getToken = () => localStorage.getItem("loginToken");
const toPersianDigits = (num) =>
  String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

  const decrement = () => {
    setQuantity((q) => {
      const next = Math.max(0, q - 1);
      if (next === 0) setEditing(false);
      return next;
    });
  };

  const increment = () => {
    setQuantity((q) => {
      const next = Math.min(q + 1, 100);
      setEditing(next > 0);
      return next;
    });
  };

  const handleChange = (e) => {
    const raw = String(e.target.value || "");

    // تبدیل اعداد فارسی به انگلیسی
    const fixDigits = raw.replace(
      /[۰-۹]/g,
      (d) => "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(d)],
    );

    const digitsOnly = fixDigits.replace(/\D/g, "");
    let val = parseInt(digitsOnly || "0", 10);

    if (val > 100) val = 100; // محدود به حداکثر
    setQuantity(val);
    setEditing(val > 0);
  };

  const handleAddClick = () => {
    setQuantity(1);
    setEditing(true);
  };

  const buildPayloadForItem = (itm, count) => {
    const handler = itm?.handler ?? itm?.handler_id ?? null;
    let dataId = undefined;
    if (itm?.handler_data?.id != null) dataId = itm.handler_data.id;
    else if (typeof itm?.id === "string" && itm.id.includes("/"))
      dataId = itm.id.split("/")[1];
    else if (typeof itm?.id === "string") dataId = itm.id;

    const data = {};
    if (dataId !== undefined) data.id = dataId;
    data.count = count;

    if (itm?.handler_data?.amount !== undefined)
      data.amount = itm.handler_data.amount;
    else if (itm?.amount !== undefined) data.amount = itm.amount;

    if (
      !data.amount &&
      handler &&
      String(handler).toLowerCase().includes("wallet")
    ) {
      if (itm?.price) data.amount = itm.price;
      else if (itm?.handler_data?.price) data.amount = itm.handler_data.price;
    }

    return { handler_id: handler, data };
  };

  const formatNumber = (n) => {
    try {
      return new Intl.NumberFormat("fa-IR").format(n);
    } catch {
      return String(n);
    }
  };

  const sendSingleItem = async () => {
    if (quantity <= 0) {
      return MySwal.fire({
        icon: "warning",
        text: "تعداد باید بزرگ‌تر از صفر باشد.",
        confirmButtonColor: "#3085d6",
        color: "#fff",
        background: "#222",
      });
    }

    const token = getToken();
    if (!token) {
      return MySwal.fire({
        icon: "warning",
        text: "ابتدا وارد شوید.",
        confirmButtonColor: "#3085d6",
        color: "#fff",
        background: "#222",
      });
    }

    const handler = item?.handler ?? item?.handler_id ?? null;
    if (!handler) {
      console.error("Missing handler on item:", item);
      return MySwal.fire({
        icon: "error",
        text: "آیتم نامعتبر است (handler مشخص نشده).",
        confirmButtonColor: "#d33",
        color: "#fff",
        background: "#222",
      });
    }

    const payloadObj = buildPayloadForItem(item, quantity);

    if (
      !payloadObj.handler_id ||
      typeof payloadObj.data.count === "undefined"
    ) {
      console.error("Invalid payload:", payloadObj);
      return MySwal.fire({
        icon: "error",
        text: "آیتم قابل ارسال نیست.",
        confirmButtonColor: "#d33",
        color: "#fff",
        background: "#222",
      });
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payloadObj),
      });

      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch {}

      if (!res.ok) {
        const devMsgs = json?.devMessages;
        const msg =
          Array.isArray(devMsgs) && devMsgs.length
            ? devMsgs.join("\n")
            : json?.message || text;
        console.error("Server error:", res.status, text);
        return MySwal.fire({
          icon: "error",
          text: msg,
          confirmButtonColor: "#d33",
          color: "#fff",
          background: "#222",
        });
      }

      if (quantity > 0) {
        addToCart({ ...item, quantity });
        updateQuantity(item.id, quantity);
      } else {
        removeFromCart(item.id);
      }

      if (json?.cart) {
        const total = json.cart.total_price ?? null;
        const details = Array.isArray(json.cart.details)
          ? json.cart.details
          : [];

        const linesHtml = details
          .map((d, idx) => {
            const title = d?.title || d?.id || `آیتم ${idx + 1}`;
            const count = d?.count ?? "-";
            const price = d?.price ?? "-";
            return `
      <div style="margin-bottom:6px;">
        <strong>${title}</strong><br/>
        <span style="color:#ffd700;">تعداد: ${formatNumber(count)}</span> —
        <span style="color:#333;">قیمت: ${formatNumber(price)}</span>
      </div>
    `;
          })
          .join("");

        const htmlMsg = `
    <div style="text-align:right;">
      <p style="font-weight:bold;">سبد خرید شما به‌روزرسانی شد.</p>
      ${total !== null ? `<p>مجموع سبد: <strong>${formatNumber(total)}</strong></p>` : ""}
      ${linesHtml || "<p>هیچ آیتمی در جزئیات نیست.</p>"}
    </div>
  `;

        MySwal.fire({
          icon: "success",
          html: htmlMsg,
          confirmButtonColor: "#3085d6",
          color: "#fff",
          background: "#222",
        });
      } else {
        const successMsg = json?.message || "درخواست با موفقیت ارسال شد.";
        MySwal.fire({
          icon: "success",
          text: successMsg,
          confirmButtonColor: "#3085d6",
          color: "#fff",
          background: "#222",
        });
      }
    } catch (networkErr) {
      console.error("Network error:", networkErr);
      MySwal.fire({
        icon: "error",
        text: "خطا در ارتباط با سرور. اتصال اینترنت یا سرور را بررسی کنید.",
        confirmButtonColor: "#d33",
        color: "#fff",
        background: "#222",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-100">
      <div className="d-flex flex-wrap justify-content-end gap-2">
        {/* وقتی editing نیست، همان حالت افزودن + ارسال */}
        {!editing ? (
          <div className="d-flex flex-column flex-md-row">
            <button
              onClick={handleAddClick}
              className="btn btn-sm btn-light mb-2 ms-2"
              disabled={loading}
            >
              افزودن
            </button>
            <button
              onClick={sendSingleItem}
              className="btn btn-primary mb-2 d-flex align-items-center px-3"
              disabled={loading}
              title="ارسال به سرور"
            >
              {loading ? "در حال ارسال..." : "ارسال به سبد خرید"}
            </button>
          </div>
        ) : (
          // وقتی editing شد، دو ردیف برای دسکتاپ و تبلت
          <div className="d-flex flex-column align-items-end gap-2 w-100">
            {/* ردیف اول: افزایش/کاهش و اینپوت */}
            <div className="d-flex align-items-center gap-1 order-1">
              <button
                onClick={increment}
                className="btn btn-sm btn-outline-light"
                disabled={loading || quantity >= 100}
              >
                <FaPlus />
              </button>
              <input
                type="text"
                inputMode="numeric"
                value={toPersianDigits(quantity)}
                onChange={handleChange}
                className="form-control form-control-sm text-center"
                style={{ width: "60px" }}
                disabled={loading}
                aria-label="تعداد"
              />
              <button
                onClick={decrement}
                className="btn btn-sm btn-outline-light"
                disabled={loading}
              >
                <FaMinus />
              </button>
            </div>

            {/* ردیف دوم: ارسال به سبد خرید */}
            <div className="order-2 mt-2 mt-md-0">
              <button
                onClick={sendSingleItem}
                className="btn btn-primary d-flex align-items-center px-3"
                disabled={loading}
                title="ارسال به سرور"
              >
                {loading ? "در حال ارسال..." : "ارسال به سبد خرید"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
