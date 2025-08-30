import { headers } from "next/headers";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
// توجه: این کاملاً در سرور اجرا میشه (Server Component)
export async function generateMetadata({ params }) {
  return {
    title: `دریافت ${params.token}`,
  };
}

export default async function Page({ params }) {
  const { token } = params;

  // فرض: آدرس سایت مقصد که قراره توکن بهش داده بشه:
  const externalURL = `${API_BASE}/roadmap/${token}/`;

  // دریافت HTML از سایت خارجی:
  const res = await fetch(externalURL, {
    method: "GET",
    headers: {
      // هدر دلخواه مثلاً:
      "User-Agent": "Next-Server",
    },
    cache: "no-store", // اگه نمی‌خوای کش بشه
  });

  if (!res.ok) {
    return (
      <div>
        <h1>خطا در دریافت HTML</h1>
        <p>کد: {res.status}</p>
      </div>
    );
  }

  const htmlContent = await res.text();

  return (
    <div
      dangerouslySetInnerHTML={{ __html: htmlContent }}
      style={{ direction: "rtl" }}
    />
  );
}
