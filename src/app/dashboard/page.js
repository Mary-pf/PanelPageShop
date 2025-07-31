'use client';

import dynamic from 'next/dynamic';

const DashboardLayout = dynamic(() => import("@/components/layouts/DashboardLayout"), {
  ssr: false,
});
const DashboardContent = dynamic(() => import("@/app/dashboard/DashboardContent"), {
  ssr: false,
});
import { useState } from 'react';
// import DashboardLayout from '@/components/layouts/DashboardLayout';
import DashboardContent from '@/app/dashboard/DashboardContent';

export default function DashboardPage() {
  const [darkMode, setDarkMode] = useState(false); // برای تم تاریک
  const [showCalendarModal, setShowCalendarModal] = useState(false); // نمایش/مخفی‌سازی مودال
  const [selectedDate, setSelectedDate] = useState(null); // تاریخ انتخاب‌شده

  return (
    <DashboardLayout>
      <DashboardContent
        darkMode={darkMode}
        showCalendarModal={showCalendarModal}
        setShowCalendarModal={setShowCalendarModal}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
      />
    </DashboardLayout>
  );
}
