"use client";

import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import Link from 'next/link';
import InvoiceInfoForm from '@/components/InvoiceInfoForm';
import { Modal, Button } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';


function formatDate(dateString) {
  if (!dateString) return '-'; // اگر مقدار خالی بود
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '-'; // اگر تاریخ نامعتبر بود
  return d.toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}


function formatPrice(amount) {
  return amount.toLocaleString('fa-IR') + ' تومان';
}

function StatusBadge({ status }) {
  let className = '';
  switch (status) {
    case 'موفق': className = 'badge bg-success'; break;
    case 'ناموفق': className = 'badge bg-danger'; break;
    default: className = 'badge bg-secondary';
  }
  return (
    <span className={className} style={{ minWidth: 70, textAlign: 'center', display: 'inline-block', fontWeight: 600, fontSize: '0.75rem', padding: '0.35em 0.7em', borderRadius: '12px', boxShadow: '0 1px 5px rgba(0,0,0,0.12)' }}>
      {status}
    </span>
  );
}

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

export default function PaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  const [statusFilter, setStatusFilter] = useState('همه');
  const [methodFilter, setMethodFilter] = useState('همه');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [totalCount, setTotalCount] = useState(0);
const [pageSize, setPageSize] = useState(10);
const [showModal, setShowModal] = useState(false);
const handleClose = () => setShowModal(false);
const handleShow = () => setShowModal(true);


  // === Fetch from server with query params ===
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        const params = {};
        if (debouncedSearchTerm) params.q = debouncedSearchTerm;
        if (statusFilter !== 'همه') params['filter__status'] = statusFilter;
        if (methodFilter !== 'همه') params['filter__method'] = methodFilter;

        // Authentication token from localStorage
        const token = localStorage.getItem('loginToken');
        const headers = token
          ? { Authorization: `Bearer ${token}` }
          : {};

        const res = await axios.get('https://api.braintest.ir/v1/pay/history/', { params, headers });
const results = Array.isArray(res.data?.results?.transactions)
  ? res.data.results.transactions
  : [];
setPayments(results);
setTotalCount(res.data?.count || results.length);

      } catch (err) {
        console.error('Error fetching payments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, [debouncedSearchTerm, statusFilter, methodFilter]);

  const filteredPayments = useMemo(() => {
    let filtered = payments;
    // client-side filters if needed
    return filtered;
  }, [payments]);

  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPayments.slice(start, start + itemsPerPage);
  }, [filteredPayments, currentPage]);

const totalPages = Math.ceil(totalCount / itemsPerPage);
  // const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);

  const requestSort = key => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  function SortIcon({ columnKey }) {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === 'asc'
      ? <i className="bi bi-arrow-up-short ms-1"></i>
      : <i className="bi bi-arrow-down-short ms-1"></i>;
  }

  return (
    <div dir="rtl" className="py-5" style={{ minHeight: '100vh', fontFamily: 'Vazirmatn, sans-serif', background: 'linear-gradient(to right, #1c1f2f, #12141f)', padding: '2rem 1rem' }}>
      <div className="container" style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '1.5rem', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', boxShadow: 'inset 0 0 25px rgba(255,255,255,0.1),0 15px 35px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.2)', padding: '1rem' }}>
        <div className="card shadow-lg rounded-4" style={{ border: 'none', backgroundColor: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.07)' }}>
          <div className="card-header d-flex flex-column gap-3" style={{ backgroundImage: 'linear-gradient(315deg,#4B6CB7 0%,#182848 74%)', color: '#fff', borderTopLeftRadius: '1rem', borderTopRightRadius: '1rem', padding: '1.25rem 1.5rem', fontWeight: 700, fontSize: '1.6rem' }}>
            <div className="mt-3">
  <button className="btn btn-outline-light btn-sm" onClick={handleShow}>
    ثبت اطلاعات فاکتور
  </button>
</div>

            <div className="d-flex align-items-center gap-2"><i className="bi bi-wallet2" style={{ fontSize: '1.5rem' }}></i>سابقه پرداخت‌ها</div>
            <div className="d-flex flex-wrap align-items-center gap-3">
              <input
                type="search"
                placeholder="جستجو شماره سفارش"
                className="form-control form-control-sm"
                style={{ width: 200 }}
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
              <select
  className="form-select form-select-sm"
  style={{ width: 120 }}
  value={statusFilter}
  onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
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
                onChange={e => { setMethodFilter(e.target.value); setCurrentPage(1); }}
              >
                <option>همه</option>
                <option value="1">درگاه بانکی</option>
                <option value="2">کیف پول</option>
                <option value="3">کارت به کارت</option>
              </select>
            </div>
          </div>
          <div className="card-body p-0">
            {loading ? (
              <div className="d-flex justify-content-center align-items-center" style={{ height: 180 }}><div className="spinner-border text-primary" style={{ width:36,height:36 }} role="status"></div></div>
            ) : paginatedPayments.length === 0 ? (
              <p className="text-center text-muted fs-5 py-5">هیچ پرداختی یافت نشد.</p>
            ) : (
              <div className="table-responsive" style={{ boxShadow: '0 0 20px rgba(0,0,0,0.08)', borderRadius: '1rem', overflow: 'hidden' }}>
  <table className="table text-center mb-0" style={{ minWidth: 600 }}>
    <thead style={{ backgroundColor: '#4B6CB7', color: '#fff' }}>
      <tr style={{ fontSize: '0.95rem' }}>
        <th style={{ padding: '1rem 0.75rem' }}>شماره سفارش</th>
        <th>مبلغ</th>
        <th>تاریخ پرداخت نهایی</th>
        <th>نوع خرید</th>
        <th>وضعیت</th>
        <th>فاکتور</th>
      </tr>
    </thead>
    <tbody style={{ fontSize: '0.9rem', backgroundColor: '#fff' }}>
  {paginatedPayments.map((p, index) => (
    <tr
      key={p.id || p.uid || index}
      className="align-middle"
      style={{ transition: 'background 0.2s ease-in-out' }}
      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(75,108,183,0.05)'}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
    >
      <td style={{ padding: '0.9rem 0.75rem', fontWeight: '500' }}>{p.uid}</td>
      <td>{formatPrice(p.paid_amount)}</td>
<td>{formatDate(p.submit_on)}</td>
      <td>{p.method === 1 ? 'درگاه بانکی' : p.method === 2 ? 'کیف پول' : 'نامشخص'}</td>
      <td><StatusBadge status={p.status === 1 ? 'موفق' : 'ناموفق'} /></td>
     <td>
  {p.has_invoice === true ? (
    <Link
  href={`/payment-history/invoice/${p.uid}`}
  target="_blank"
  rel="noopener noreferrer"
  className="btn btn-sm btn-outline-primary"
>
  مشاهده
</Link>

  ) : (
    <span className="text-muted">—</span>
  )}
</td>


    </tr>
  ))}
</tbody>

  </table>
</div>

            )}
          </div>
          {paginatedPayments.length > 0 && (
            <div className="card-footer d-flex justify-content-center" style={{ padding: '0.75rem' }}>
              <nav><ul className="pagination pagination-sm mb-0">
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}><button className="page-link" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>‹</button></li>
                {[...Array(totalPages)].map((_, i) => {
                  const num = i + 1;
                  return (
                    <li key={num} className={`page-item ${currentPage === num ? 'active' : ''}`}><button className="page-link" onClick={() => setCurrentPage(num)}>{num}</button></li>
                  );
                })}
                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}><button className="page-link" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>›</button></li>
              </ul></nav>
            </div>
          )}
        </div>
      </div>
      <Modal show={showModal} onHide={handleClose} size="lg" centered scrollable>
  <Modal.Header className="justify-content-center position-relative bg-white">
    <Modal.Title className="mx-auto text-center w-100">فرم اطلاعات فاکتور</Modal.Title>
    {/* دکمه بستن رو با استایل position:absolute و سمت چپ قرار میدیم */}
    <button
      type="button"
      className="btn-close position-absolute"
      style={{ left: 10, right: "auto" }}
      aria-label="Close"
      onClick={handleClose}
    />
  </Modal.Header>
  <Modal.Body>
    <InvoiceInfoForm />
  </Modal.Body>
</Modal>


    </div>
  );
}
