"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import axios from "axios";
import Link from "next/link";
import InvoiceInfoForm from "@/components/InvoiceInfoForm";
import { Modal, Spinner } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { AiFillHome } from "react-icons/ai";
import { useLoading } from "@/context/LoadingContext";
import { useRouter } from "next/navigation";
// import '@/app/globals.css';

// توابع کمکی
function formatDate(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function toPersianDigits(str) {
  if (!str) return "";
  return str.toString().replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
}

function formatPrice(amount = 0) {
  try {
    return Number(amount).toLocaleString("fa-IR") + " تومان";
  } catch (e) {
    return "-";
  }
}

function getMethodText(method) {
  switch (Number(method)) {
    case 1:
      return "درگاه بانکی";
    case 2:
      return "کیف پول";
    case 3:
      return "کارت به کارت";
    default:
      return "نامشخص";
  }
}

function getStatusText(status) {
  switch (Number(status)) {
    case 1:
      return "موفق";
    case 0:
      return "ناموفق";
    case 3:
      return "در انتظار";
    case 4:
      return "ناتمام";
    default:
      return "نامشخص";
  }
}

function StatusBadge({ status }) {
  const statusText = getStatusText(status);
  let className = "";
  switch (statusText) {
    case "موفق":
      className = "badge bg-success";
      break;
    case "ناموفق":
      className = "badge bg-danger";
      break;
    case "در انتظار":
      className = "badge bg-warning text-dark";
      break;
    case "ناتمام":
      className = "badge bg-secondary";
      break;
    default:
      className = "badge bg-secondary";
  }
  return (
    <span
      className={className}
      style={{
        minWidth: 70,
        textAlign: "center",
        display: "inline-block",
        fontWeight: 600,
        fontSize: "0.75rem",
        padding: "0.35em 0.7em",
        borderRadius: "12px",
        boxShadow: "0 1px 5px rgba(0,0,0,0.12)",
      }}
    >
      {statusText}
    </span>
  );
}

// Debounce hook
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
// normalize API invoice data to shape expected by form
function normalizeInvoiceData(data) {
  if (!data)
    return {
      is_legal_person: false,
      city: "",
      post_code: "",
      address: "",
      first_name: "",
      last_name: "",
      mobile: "",
      national_code: "",
      co_name: "",
      registration_code: "",
      national_id: "",
      phone: "",
    };

  const toBool = (v) => {
    if (v === true || v === 1 || v === "1" || v === "true" || v === "True")
      return true;
    return false;
  };

  return {
    is_legal_person: toBool(
      data.is_legal_person ?? data.isLegalPerson ?? data.legal ?? false,
    ),
    city: data.city ?? data.city_name ?? "",
    post_code: data.post_code ?? data.postal_code ?? "",
    address: data.address ?? "",
    first_name: data.first_name ?? data.firstName ?? "",
    last_name: data.last_name ?? data.lastName ?? "",
    mobile: data.mobile ?? data.phone_mobile ?? data.phone ?? "",
    national_code: data.national_code ?? data.nationalCode ?? "",
    co_name: data.co_name ?? data.company_name ?? "",
    registration_code: data.registration_code ?? data.registrationCode ?? "",
    national_id: data.national_id ?? "",
    phone: data.phone ?? "",
  };
}

export default function PaymentHistory() {
    const router = useRouter();
  const invoiceCache = useRef(null);
  const { showLoader, hideLoader } = useLoading();
  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(true);

  const [invoiceFormData, setInvoiceFormData] = useState(() =>
    normalizeInvoiceData(null),
  );
  const [loadingInvoice, setLoadingInvoice] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: "date",
    direction: "desc",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [totalCount, setTotalCount] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const handleClose = () => setShowModal(false);
  const handleShow = () => setShowModal(true);

  // Fetch payments
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoadingPayments(true);
        const params = {};
        if (debouncedSearchTerm) params.q = debouncedSearchTerm;
        if (statusFilter && statusFilter !== "همه")
          params["filter__status"] = statusFilter;
        if (methodFilter && methodFilter !== "همه")
          params["filter__method"] = methodFilter;

        const token = localStorage.getItem("loginToken");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const res = await axios.get(`${API_BASE}/pay/history/`, {
          params,
          headers,
        });
        const results = Array.isArray(res.data?.results?.transactions)
          ? res.data.results.transactions
          : Array.isArray(res.data?.results)
            ? res.data.results
            : Array.isArray(res.data)
              ? res.data
              : [];
        setPayments(results);
        setTotalCount(res.data?.count ?? results.length);
      } catch (err) {
        console.error("Error fetching payments:", err);
      } finally {
        setLoadingPayments(false);
        hideLoader();
      }
    };
    fetchPayments();
  }, [debouncedSearchTerm, statusFilter, methodFilter]);

  // Fetch invoice info on mount
  useEffect(() => {
    const fetchInvoiceInfo = async () => {
      if (invoiceCache.current) {
        setInvoiceFormData(invoiceCache.current);
        setLoadingInvoice(false);
        return;
      }

      try {
        setLoadingInvoice(true);
        const token = localStorage.getItem("loginToken");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(`${API_BASE}/pay/invoice/`, { headers });

        const raw =
          res.data?.official_information ??
          res.data?.data?.official_information ??
          res.data?.data ??
          res.data ??
          null;

        const normalized = normalizeInvoiceData(raw);
        invoiceCache.current = normalized; // ذخیره در کش
        setInvoiceFormData(normalized);
      } catch (err) {
        console.error("Error fetching invoice info:", err);
      } finally {
        setLoadingInvoice(false);
      }
    };
    fetchInvoiceInfo();
  }, []);
  // Also fetch when modal opens to ensure freshest values
  useEffect(() => {
    if (!showModal) return;
    if (invoiceCache.current) {
      setInvoiceFormData(invoiceCache.current);
      setLoadingInvoice(false);
      return;
    }
    const fetchInvoiceOnOpen = async () => {
      try {
        setLoadingInvoice(true);
        showLoader("در حال بارگذاری پرداخت‌ها...");
        const token = localStorage.getItem("loginToken");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(`${API_BASE}/pay/invoice/`, { headers });

        const raw =
          res.data?.official_information ??
          res.data?.data?.official_information ??
          res.data?.data ??
          res.data ??
          null;

        const normalized = normalizeInvoiceData(raw);
        invoiceCache.current = normalized;
        setInvoiceFormData(normalized);
      } catch (err) {
        console.error("Error fetching invoice info on open:", err);
      } finally {
        setLoadingInvoice(false);
        hideLoader();
      }
    };
    fetchInvoiceOnOpen();
  }, [showModal]);

  const filteredPayments = useMemo(() => payments, [payments]);
  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPayments.slice(start, start + itemsPerPage);
  }, [filteredPayments, currentPage]);
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // callback after invoice saved
  const handleInvoiceSaved = (serverReturnedData) => {
    const normalized = normalizeInvoiceData(serverReturnedData);
    setInvoiceFormData((prev) => ({ ...prev, ...normalized }));
    handleClose();
  };
  

  return (
      <>
        <div className="payment-history-page py-5">
          <button
        onClick={() => router.push("/")}
        style={{
          position: "fixed",
          top: 30,
          right: 30,
          width: 55,
          height: 55,
          borderRadius: "50%",
          border: "2px solid #666",
          backgroundColor: "#2c3e50",
          color: "white",
          zIndex: 1050,
        }}
      >
        <AiFillHome size={24} />
      </button>
          <div
            className="container"
            style={{
              // background: "rgba(255,255,255,0.1)",
              borderRadius: "1.5rem",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              boxShadow:
                "inset 0 0 25px rgba(255,255,255,0.1),0 15px 35px rgba(0,0,0,0.4)",
              border: "1px solid rgba(255,255,255,0.2)",
              padding: "1rem",
              maxWidth: "100%",
              // overflowX: "auto",
              // overflowY: "auto",
            }}
          >
            <div
              className="card shadow-lg rounded-4"
              style={{
                border: "none",
                backgroundColor: "#fff",
                boxShadow: "0 10px 30px rgba(0,0,0,0.07)",
                margin: "0 auto",
              }}
            >
              <div className="card-header d-flex flex-column gap-3 card-header-custom">
                <div className="mt-3">
                  <button
                    className="btn btn-dark text-white btn-sm"
                    onClick={handleShow}
                  >
                    ثبت اطلاعات فاکتور
                  </button>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <i
                    className="bi bi-wallet2"
                    style={{ fontSize: "1.5rem" }}
                  ></i>
                  سابقه پرداخت‌ها
                </div>
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <input
                    type="search"
                    placeholder="جستجو شماره سفارش"
                    className="form-control form-control-sm"
                    style={{ width: 200 }}
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                  <select
                    className="form-select form-select-sm"
                    style={{ width: 120 }}
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="">همه</option>
                    <option value="1">موفق</option>
                    <option value="0">ناموفق</option>
                    <option value="3">در انتظار</option>
                    <option value="4">ناتمام</option>
                  </select>

                  <select
                    className="form-select form-select-sm"
                    style={{ width: 140 }}
                    value={methodFilter}
                    onChange={(e) => {
                      setMethodFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="">همه</option>
                    <option value="1">درگاه بانکی</option>
                    <option value="2">کیف پول</option>
                    <option value="3">کارت به کارت</option>
                  </select>
                </div>
              </div>

              <div className="card-body p-2 p-md-3">
                {loadingPayments ? (
                  <div
                    className="d-flex justify-content-center align-items-center"
                    style={{ height: 200 }}
                  >
                    <Spinner animation="border" variant="primary" />
                  </div>
                ) : (
                  <div
                    className="table-responsive"
                    style={{ overflowX: "auto" }}
                  >
                    <table
                      className="table table-sm text-center mb-0"
                      style={{ minWidth: 600 }}
                    >
                      <thead className="bg-primary text-white">
                        <tr>
                          <th style={{ fontSize: "0.8rem", padding: "0.5rem" }}>
                            شماره سفارش
                          </th>
                          <th style={{ fontSize: "0.8rem", padding: "0.5rem" }}>
                            مبلغ
                          </th>
                          <th style={{ fontSize: "0.8rem", padding: "0.5rem" }}>
                            تاریخ
                          </th>
                          <th style={{ fontSize: "0.8rem", padding: "0.5rem" }}>
                            روش پرداخت
                          </th>
                          <th style={{ fontSize: "0.8rem", padding: "0.5rem" }}>
                            وضعیت
                          </th>
                          <th
                            style={{ fontSize: "0.8rem", padding: "0.5rem" }}
                            className="text-lg-center"
                          >
                            فاکتور
                          </th>
                        </tr>
                      </thead>
                      <tbody style={{ fontSize: "0.75rem" }}>
                        {paginatedPayments.map((p, index) => (
                          <tr key={p.id || p.uid || index}>
                            <td>{toPersianDigits(p.uid)}</td>
                            <td>{formatPrice(p.paid_amount)}</td>
                            <td>{formatDate(p.submit_on)}</td>
                            <td>{getMethodText(p.method)}</td>
                            <td>
                              <StatusBadge status={p.status} />
                            </td>
                            <td className="text-lg-center">
                              {p.invoice_url ? (
                                <Link
                                  href={p.invoice_url}
                                  target="_blank"
                                  className="btn btn-sm btn-outline-primary"
                                >
                                  مشاهده
                                </Link>
                              ) : (
                                <span>-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                        {paginatedPayments.length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center py-4">
                              هیچ پرداختی یافت نشد
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="d-flex justify-content-center mt-3 gap-2 flex-wrap">
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`btn btn-sm ${currentPage === i + 1 ? "btn-primary" : "btn-outline-primary"}`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Modal ثبت اطلاعات فاکتور */}
          <Modal show={showModal} onHide={handleClose} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>ثبت اطلاعات فاکتور</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {loadingInvoice ? (
                <div
                  className="d-flex justify-content-center align-items-center"
                  style={{ height: 150 }}
                >
                  <Spinner animation="border" variant="primary" />
                </div>
              ) : (
                <InvoiceInfoForm
                  formData={invoiceFormData}
                  setFormData={setInvoiceFormData}
                  onSaved={handleInvoiceSaved}
                />
              )}
            </Modal.Body>
          </Modal>
        </div>

        <style jsx>{`
          .payment-container {
            max-width: 600px;
            margin: 0 auto;
            transition: none !important; /* جلوگیری از جابه‌جایی ناگهانی */
          }
          @media (max-width: 700px) {
            .payment-history-page {
              direction: rtl;
              min-height: 100vh;
              padding: 2rem 1rem;
            }
          }
        `}</style>
      </>
  );
}
