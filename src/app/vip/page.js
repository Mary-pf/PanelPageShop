'use client';

import VIP from "@/layout/vip/Vip";
import WhatsAppButton from "@/layout/Support";
import DashboardLayout from "@/components/layouts/DashboardLayout";

export default function VIPPage() {
  return (
    <>
    <DashboardLayout>
      <WhatsAppButton />
      <VIP />
    </DashboardLayout>
    </>
  );
}
