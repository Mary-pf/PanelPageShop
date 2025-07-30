import React, { Suspense } from 'react';
import QuestionPage from './QuestionPage';

export default function RecordPage() {
  return (
    <Suspense fallback={<div>در حال بارگذاری...</div>}>
      <QuestionPage />
    </Suspense>
  );
}
