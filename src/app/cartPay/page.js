import { Suspense } from "react";
import PaymentResult from "./ClientPaymentResult";

export default function Page() {
  return (
    <Suspense fallback={<p>در حال بارگذاری...</p>}>
      <PaymentResult />;
    </Suspense>
  );
}
