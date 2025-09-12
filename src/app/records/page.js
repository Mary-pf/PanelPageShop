import Mycourses from "@/pages/MyCourses";
import WhatsAppButton from "@/layout/Support";
import DashboardLayout from "@/components/layouts/DashboardLayout";

export default function RecordsPage() {
  return (
    <>
      <DashboardLayout>
        <WhatsAppButton />
        <Mycourses />
      </DashboardLayout>
    </>
  );
}
