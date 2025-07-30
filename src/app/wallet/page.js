import WalletRecharge from "@/layout/wallet/WalletRecharge";
import WhatsAppButton from "@/layout/Support";
import { Suspense } from "react";
// import DashboardLayout from "@/components/layouts/DashboardLayout";

export default function WalletPage() {
  return (
    <>
     <Suspense fallback={<div>در حال بارگذاری...</div>}>
    {/* <DashboardLayout> */}
      <WhatsAppButton />
      <WalletRecharge />
    {/* </DashboardLayout> */}
     </Suspense>
    </>
  );
}
