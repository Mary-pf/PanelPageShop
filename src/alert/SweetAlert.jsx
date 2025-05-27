import { useEffect } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const sweetalert = () => {
    const navigate = useNavigate();
    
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
        if (isConfirmed) navigate("/shop");
      });
    }
  }, [navigate]);
};


export default sweetalert;