"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function ResultPage() {
  const router = useRouter();
  const { recordToken } = useParams();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      console.log("✅ result page mount شد", { recordToken, API_BASE });

      if (!recordToken || !API_BASE) {
        console.error("❌ token یا API_BASE خالیه!");
        setLoading(false);
        return;
      }

      try {
        // دریافت وضعیت رکورد
        const res = await fetch(`${API_BASE}/roadmap/${recordToken}/`);
        if (!res.ok) throw new Error("❌ خطا در دریافت roadmap");

        const initialData = await res.json();
        const data = initialData.roadmap;
        
        if (data.is_finished) {
          router.push(data.result_url);
          return;
        }

        if (data.in_generate_ai_waitlist) {
          router.push(`/timer/${recordToken}`);
          return;
        }

        // ✅ اگر نیازی به احراز نبود → درخواست ساخت گزارش
        const token = localStorage.getItem("loginToken");
        console.log("➡️ PATCH برای شروع تولید گزارش");
        const patchRes = await fetch(`${API_BASE}/roadmap/${recordToken}/`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ generate_report: true }),
        });

        if (!patchRes.ok) throw new Error("❌ PATCH شکست خورد");

        console.log("✅ گزارش در حال تولید → انتقال به تایمر");
        router.push(`/timer/${recordToken}`);
      } catch (e) {
        console.error("❌ خطا:", e);
        alert("خطا در تولید گزارش");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [recordToken]);

  if (loading)
    return <p style={{ textAlign: "center" }}>در حال آماده‌سازی...</p>;
  return null;
}
