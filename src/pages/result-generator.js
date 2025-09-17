"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

export default function ResultGeneratorPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  useEffect(() => {
    async function checkStatus() {
      const res = await fetch(
        `${API_BASE}/roadmap/${token}`,
      );
      const data = await res.json();

      if (data.is_finished) {
        router.push(`/report?token=${token}`);
        return;
      }

      if (data.auth_required === false) {
        const patchRes = await fetch(
          `${API_BASE}/roadmap/${token}`,
          {
            method: "PATCH",
          },
        );
        if (patchRes.ok) {
          router.push(`/timer?token=${token}`);
        }
      } else {
        router.push(`/timer?token=${token}`);
      }
    }

    if (token) checkStatus();
  }, [token, router]);

  return (
    <div style={{ textAlign: "center", marginTop: 50 }}>
      در حال آماده‌سازی نتیجه...
    </div>
  );
}
