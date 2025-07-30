'use client';

import { Suspense } from "react";
import VIP from "@/layout/vip/Vip";
import WhatsAppButton from "@/layout/Support";
import DashboardLayout from "@/components/layouts/DashboardLayout";

export default function VIPPage() {
  return (
    <>
     <Suspense fallback={<div>در حال بارگذاری...</div>}>
    <DashboardLayout>
      <WhatsAppButton />
      <VIP />
    </DashboardLayout>
     </Suspense>
    </>
  );
}
