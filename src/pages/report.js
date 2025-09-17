"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;


export default function ReportPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [html, setHtml] = useState("");

  useEffect(() => {
    async function fetchReport() {
      const res = await fetch(`${API_BASE}/report/${token}`);
      const text = await res.text();
      setHtml(text);
    }
    if (token) fetchReport();
  }, [token]);

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
