"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import { useRouter } from "next/navigation";

const InvoicePage = () => {
  const { id } = useParams();
  const [invoiceHTML, setInvoiceHTML] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`https://api.braintest.ir/api/v1/pay/invoice/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setInvoiceHTML(res.data.html);
      } catch (error) {
        console.error("خطا در دریافت فاکتور:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchInvoice();
  }, [id]);

  if (loading) return <p>در حال بارگذاری فاکتور...</p>;
  if (!invoiceHTML) return <p>فاکتور پیدا نشد.</p>;

  return (
    <div className="container mt-4">
      <div dangerouslySetInnerHTML={{ __html: invoiceHTML }} />
    </div>
  );
};

export default InvoicePage;
