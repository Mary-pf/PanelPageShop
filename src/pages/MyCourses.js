"use client";

import { useEffect } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";

const Mycourses = () => {
  const router = useRouter();

  useEffect(() => {
    const boughtTests = JSON.parse(localStorage.getItem("boughtTests")) || [];
    if (!boughtTests.length) {
      Swal.fire({
        icon: "warning",
        title: "!هیچ آزمونی خریداری نشده",
        text: "برای مشاهده آزمون‌ها خرید آزمون  را کلیک کنید",
        confirmButtonText: "خرید آزمون",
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

    // اضافه کردن state به history
    window.history.pushState(null, document.title, window.location.href);

    const onPopState = (event) => {
      if (Swal.isVisible()) {
        Swal.close();
        // بعد از بستن swal کمی صبر کن و سپس به صفحه قبلی برگرد
        setTimeout(() => {
          router.back();
        }, 100);

        // مجدداً pushState کن تا مرورگر سریعاً به عقب نره
        window.history.pushState(null, document.title, window.location.href);
      } else {
        // اگر swal باز نیست مستقیم برگرد
        router.back();
      }
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [router]);

  return (
    <div>
      {/* <h4>آزمون‌های من</h4> */}
      {/* محتوای آزمون‌های خریداری‌شده اینجا نمایش داده می‌شود */}
    </div>
  );
};

export default Mycourses;
