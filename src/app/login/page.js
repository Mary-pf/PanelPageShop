import React, { Suspense } from "react";
import dynamic from "next/dynamic";

// Client Component Login
const Login = dynamic(() => import("../page"), {
  ssr: false, // مهم: فقط client
});

export default function LoginPage() {
  return (
    <Suspense fallback={<div>در حال بارگذاری...</div>}>
      <Login />
    </Suspense>
  );
}
