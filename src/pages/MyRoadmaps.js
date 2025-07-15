"use client";

import { useEffect } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { useLoading } from "@/context/LoadingContext";

const MyRoadmaps = () => {
  const router = useRouter();
        const { hideLoader } = useLoading();

  useEffect(() => {
    // اینجا چون useEffect فقط در کلاینت اجرا می‌شود، localStorage مشکلی ندارد
    const boughtTests = JSON.parse(localStorage.getItem("boughtTests")) || [];
    if (!boughtTests.length) {
      Swal.fire({
        icon: "warning",
        title: "!هیچ نقشه شناختی خریداری نشده",
        text: "برای مشاهده نقشه شناخت‌ها کلیک کنید",
        confirmButtonText: "خرید نقشه شناخت",
        showCancelButton: true,
        cancelButtonText: "برگشت",
        reverseButtons: true,
        width: "390px",
        customClass: {
          title: "swal-title",
          popup: "swal-popup",
          confirmButton: "swal-confirm",
          cancelButton: "swal-cancel",
          htmlContainer: "swal-text",
        },
      }).then(({ isConfirmed }) => {
        if (isConfirmed) router.push("/shop");
      });
    }


    window.history.pushState(null, document.title, window.location.href);

    const onPopState = () => {
      if (Swal.isVisible()) {
        Swal.close();
        setTimeout(() => {
          router.back();
        }, 80);

        window.history.pushState(null, document.title, window.location.href);
      } else {
        router.back();
      }
    };

    
      useEffect(() => {
    hideLoader();
  }, []);

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [router]);

  return (
    <div>
      {/* ... */}
    </div>
  );
};

export default MyRoadmaps;
