import React, { Suspense } from "react";
import dynamic from "next/dynamic";

const Login = dynamic(() => import("@/app/login/page"), { ssr: false });

export default function Page() {
  return (
    <Suspense fallback={<div>در حال بارگذاری...</div>}>
      <Login />
    </Suspense>
  );
}
