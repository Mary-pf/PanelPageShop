import { useEffect } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const MyRoadmaps = () => {
  const navigate = useNavigate();

  useEffect(() => {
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
        if (isConfirmed) navigate("/shop");
      });
    }

    // اضافه کردن state به تاریخچه برای کنترل Back
    window.history.pushState(null, document.title, window.location.href);

    const onPopState = () => {
      if (Swal.isVisible()) {
        Swal.close();
        setTimeout(() => {
          navigate(-1);
        }, 80);

        window.history.pushState(null, document.title, window.location.href);
      } else {
        navigate(-1);
      }
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [navigate]);

  return (
    <div>
      {/* <h4>نقشه شناخت‌های من</h4> */}
      {/* محتوای نقشه شناخت‌های خریداری‌شده اینجا نمایش داده می‌شود */}
    </div>
  );
};

export default MyRoadmaps;
