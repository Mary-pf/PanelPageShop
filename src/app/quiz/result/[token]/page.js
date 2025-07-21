
import { headers } from "next/headers";

// توجه: این کاملاً در سرور اجرا میشه (Server Component)
export async function generateMetadata({ params }) {

  return {
    title: `دریافت ${params.token}`,
  };
}

export default async function Page({ params }) {
  const { token } = params;

  // فرض: آدرس سایت مقصد که قراره توکن بهش داده بشه:
  const externalURL = `https://api.braintest.ir/v1/record/result/${token}/`;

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

  // نمایش مستقیم HTML (توجه به XSS در محیط واقعی مهمه)
  return (
    <div
      dangerouslySetInnerHTML={{ __html: htmlContent }}
      style={{ direction: "rtl" }}
    />
  );
}
