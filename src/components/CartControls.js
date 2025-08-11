"use client";

import React, { useEffect, useState } from "react";
import { FaPlus, FaMinus } from "react-icons/fa";

/**
 * مستقل، فقط ارسال همین آیتم به سرور و نمایش نتیجه بر اساس ساختار:
 * {
 *   "cart": {
 *     "total_price": ...,
 *     "details": [ { token, id, title, count, price }, ... ]
 *   }
 * }
 */
export default function CartControls({
  item,
  apiUrl = "https://api.braintest.ir/v1/pay/cart/",
}) {
  const [quantity, setQuantity] = useState(0);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initial = item?.quantity ?? item?.handler_data?.count ?? 0;
    setQuantity(Number(initial) || 0);
    if (initial && initial > 0) setEditing(true);
  }, [item]);

  const getToken = () => localStorage.getItem("loginToken");

  const increment = () => {
    setQuantity((q) => {
      const next = q + 1;
      setEditing(true);
      return next;
    });
  };

  const decrement = () => {
    setQuantity((q) => {
      const next = Math.max(0, q - 1);
      if (next === 0) setEditing(false);
      return next;
    });
  };

  const handleChange = (e) => {
    const digitsOnly = String(e.target.value || "").replace(/\D/g, "");
    const val = parseInt(digitsOnly || "0", 10);
    setQuantity(val);
    setEditing(val > 0);
  };

  const handleAddClick = () => {
    setQuantity(1);
    setEditing(true);
  };

  // === اصلاح: handler_id را از itm.handler یا itm.handler_id می‌گیریم (در این اولویت) ===
  const buildPayloadForItem = (itm, count) => {
    // handler may be provided as item.handler OR item.handler_id (server uses handler_id)
    const handler = itm?.handler ?? itm?.handler_id ?? null;

    // data.id: اولویت handler_data.id، سپس قسمت بعدی از itm.id در صورت "xxx/yyy"،
    // و در آخر خود itm.id اگر مستقل باشد
    let dataId = undefined;
    if (typeof itm?.handler_data?.id !== "undefined" && itm.handler_data.id !== null) {
      dataId = itm.handler_data.id;
    } else if (typeof itm?.id === "string" && itm.id.includes("/")) {
      const parts = itm.id.split("/");
      if (parts.length >= 2) dataId = parts[1];
    } else if (typeof itm?.id === "string") {
      dataId = itm.id;
    }

    const data = {};
    if (typeof dataId !== "undefined") data.id = dataId;

    data.count = count;

    if (typeof itm?.handler_data?.amount !== "undefined") {
      data.amount = itm.handler_data.amount;
    } else if (typeof itm?.amount !== "undefined") {
      data.amount = itm.amount;
    } else {
      // leave amount unset if not available — server may or may not require it
    }

    // fallback for wallet-like handlers (optional)
    if (!data.amount && handler && String(handler).toLowerCase().includes("wallet")) {
      if (itm?.price) data.amount = itm.price;
      else if (itm?.handler_data?.price) data.amount = itm.handler_data.price;
    }

    return {
      handler_id: handler,
      data,
    };
  };
  // === پایان تغییر ===

  const formatNumber = (n) => {
    try {
      return new Intl.NumberFormat("fa-IR").format(n);
    } catch {
      return String(n);
    }
  };

  const sendSingleItem = async () => {
    if (quantity <= 0) {
      alert("تعداد باید بزرگ‌تر از صفر باشد.");
      return;
    }

    const token = getToken();
    if (!token) {
      alert("ابتدا وارد شوید.");
      return;
    }

    // handler may be in item.handler OR item.handler_id
    const handler = item?.handler ?? item?.handler_id ?? null;
    if (!handler) {
      alert("آیتم نامعتبر است (handler مشخص نشده).");
      console.error("Missing handler on item (checked handler & handler_id):", item);
      return;
    }

    const payloadObj = buildPayloadForItem(item, quantity);

    if (!payloadObj.handler_id) {
      alert("آیتم قابل ارسال نیست: handler مشخص نشده.");
      console.error("Invalid payload (missing handler_id):", payloadObj);
      return;
    }
    if (typeof payloadObj.data.count === "undefined") {
      alert("آیتم قابل ارسال نیست: count مشخص نشده.");
      console.error("Invalid payload (missing count):", payloadObj);
      return;
    }

    console.log("Item before send:", item);
    console.log("Sending payload:", JSON.stringify(payloadObj));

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
      try { json = JSON.parse(text); } catch (e) { /* not json */ }

      console.log("HTTP status:", res.status);
      console.log("Response text:", text);
      console.log("Parsed json:", json);

      if (!res.ok) {
        const devMsgs = json?.devMessages;
        if (Array.isArray(devMsgs) && devMsgs.length > 0) {
          alert(devMsgs.join("\n"));
          console.error("Server devMessages:", devMsgs);
        } else {
          const serverMsg = json?.message || text || `خطا در ارسال (HTTP ${res.status})`;
          alert(serverMsg);
          console.error("Server error:", res.status, text);
        }
        return;
      }

      if (json?.cart) {
        const total = json.cart.total_price ?? null;
        const details = Array.isArray(json.cart.details) ? json.cart.details : [];

        const lines = details.map((d, idx) => {
          const title = d?.title || d?.id || `آیتم ${idx + 1}`;
          const count = typeof d?.count !== "undefined" ? d.count : "";
          const price = typeof d?.price !== "undefined" ? d.price : "";
          return `${title} — تعداد: ${count ? formatNumber(count) : "-"} — قیمت: ${price ? formatNumber(price) : "-"}`;
        });

        let msg = "سبد خرید شما به‌روزرسانی شد.\n\n";
        if (total !== null) msg += `مجموع سبد: ${formatNumber(total)}\n\n`;
        if (lines.length > 0) {
          msg += "جزئیات:\n" + lines.join("\n");
        } else {
          msg += "هیچ آیتمی در جزئیات نیست.";
        }

        alert(msg);
        console.log("Server cart response:", json.cart);
      } else {
        const successMsg = json?.message || "درخواست با موفقیت ارسال شد.";
        alert(successMsg);
      }
    } catch (networkErr) {
      console.error("Network error:", networkErr);
      alert("خطا در ارتباط با سرور. اتصال اینترنت یا سرور را بررسی کنید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center gap-2 justify-content-end w-100">
      {!editing ? (
        <button onClick={handleAddClick} className="btn btn-sm btn-outline-success" disabled={loading}>
          افزودن
        </button>
      ) : (
        <div className="d-flex align-items-center gap-1">
          <button onClick={decrement} className="btn btn-sm btn-outline-secondary" disabled={loading}>
            <FaMinus />
          </button>
          <input
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={handleChange}
            className="form-control form-control-sm text-center"
            style={{ width: "60px" }}
            disabled={loading}
            aria-label="تعداد"
          />
          <button onClick={increment} className="btn btn-sm btn-outline-secondary" disabled={loading}>
            <FaPlus />
          </button>
        </div>
      )}

      <button
        onClick={sendSingleItem}
        className="btn btn-primary mb-2 d-flex align-items-center px-3"
        disabled={loading}
        title="ارسال به سرور"
      >
        {loading ? "در حال ارسال..." : " ارسال به سبد خرید"}
      </button>
    </div>
  );
}
