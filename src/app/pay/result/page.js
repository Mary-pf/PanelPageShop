
import { Suspense } from 'react';
import PaymentResult from '@/components/PaymentResult';

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<p>در حال بارگذاری...</p>}>
      <PaymentResult />
    </Suspense>
  );
}
