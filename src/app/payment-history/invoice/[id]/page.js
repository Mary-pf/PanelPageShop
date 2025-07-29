"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";

const InvoicePage = () => {
  const { id } = useParams();
  const [invoiceHTML, setInvoiceHTML] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        console.log("آیدی دریافت شده:", id);
        const token = localStorage.getItem("loginToken");
        const res = await axios.get(`https://api.braintest.ir/v1/pay/invoice/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log("داده دریافت شده از API:", res.data);
        if (res.data && typeof res.data === "string" && res.data.trim() !== "") {
          setInvoiceHTML(res.data);
          setError(null);
        } else {
          setInvoiceHTML(null);
          setError("فاکتور در پاسخ سرور یافت نشد.");
        }
      } catch (error) {
        console.error("خطا در دریافت فاکتور:", error);
        setError("خطا در دریافت فاکتور از سرور.");
        setInvoiceHTML(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchInvoice();
    } else {
      setError("شماره فاکتور نامعتبر است.");
      setLoading(false);
    }
  }, [id]);

  if (loading) return <p>در حال بارگذاری فاکتور...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!invoiceHTML) return <p>فاکتور در پاسخ سرور یافت نشد.</p>;

  return (
    <div className="container mt-4">
      <div dangerouslySetInnerHTML={{ __html: invoiceHTML }} />
    </div>
  );
};

export default InvoicePage;
