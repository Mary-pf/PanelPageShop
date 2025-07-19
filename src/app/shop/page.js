'use client';

import DashboardLayout from "@/components/layouts/DashboardLayout";
import Shop from "@/components/Shop";
import WhatsAppButton from "@/layout/Support";

export default function ShopPage() {
  return (
    <>
    <DashboardLayout>

      <WhatsAppButton />
      <Shop />
    </DashboardLayout>
    </>
  );
}
