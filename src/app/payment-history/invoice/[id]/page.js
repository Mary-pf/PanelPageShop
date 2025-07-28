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
        const token = localStorage.getItem("loginToken");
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




// 
// "use client";

// import React, { useEffect, useState } from "react";
// import { useSearchParams } from "next/navigation";

// export default function InvoicePage() {
//   const searchParams = useSearchParams();
//   const transactionId = searchParams.get("transaction_id");

//   const [invoiceHtml, setInvoiceHtml] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (!transactionId) {
//       setError("شماره پیگیری نامعتبر است.");
//       return;
//     }

//     const fetchInvoice = async () => {
//       try {
//         const res = await fetch(`/api/invoice-html?transaction_id=${transactionId}`);
//         if (!res.ok) throw new Error("دریافت فاکتور با خطا مواجه شد.");
//         const html = await res.text(); // چون فایل HTML هست
//         setInvoiceHtml(html);
//       } catch (err) {
//         setError(err.message || "خطای ناشناخته");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchInvoice();
//   }, [transactionId]);

//   if (loading) return <p>در حال بارگذاری فاکتور...</p>;
//   if (error) return <p style={{ color: "red" }}>{error}</p>;

//   return (
//     <div className="invoice-container" style={{ padding: "20px" }}>
//       <h2>نمایش فاکتور</h2>
//       <div
//         className="invoice-html"
//         dangerouslySetInnerHTML={{ __html: invoiceHtml }}
//       />
//     </div>
//   );
// }
