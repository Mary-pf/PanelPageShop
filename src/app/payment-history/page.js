'use client';

import React, { useEffect, useState, useMemo } from 'react';

// داده آزمایشی فقط درگاه بانکی و نوع خرید
const dummyPayments = Array.from({ length: 45 }, (_, i) => {
  const purchaseTypes = ['خرید آزمون', 'خرید اشتراک', 'نقشه شناخت', 'کلید'];
  return {
    id: i + 1,
    orderNumber: `INV-20250719-${(100 + i).toString().padStart(3, '0')}`,
    amount: 100000 + i * 7500,
    date: new Date(2025, 6, 1 + (i % 28), 14, 0).toISOString(),
    status: i % 5 === 0 ? 'ناموفق' : 'موفق',
    method: 'درگاه بانکی',
    purchaseType: purchaseTypes[i % purchaseTypes.length],
  };
});

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('fa-IR', {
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
    case 'موفق':
      className = 'badge bg-success';
      break;
    case 'ناموفق':
      className = 'badge bg-danger';
      break;
    default:
      className = 'badge bg-secondary';
  }
  return (
    <span
      className={className}
      style={{
        minWidth: 70,
        textAlign: 'center',
        display: 'inline-block',
        fontWeight: '600',
        fontSize: '0.75rem',
        padding: '0.35em 0.7em',
        borderRadius: '12px',
        boxShadow: '0 1px 5px rgb(0 0 0 / 0.12)',
      }}
    >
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
  const [purchaseFilter, setPurchaseFilter] = useState('همه');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setTimeout(() => {
      const filteredByMethod = dummyPayments.filter((p) => p.method === 'درگاه بانکی');
      setPayments(filteredByMethod);
      setLoading(false);
    }, 700);
  }, []);

  const filteredPayments = useMemo(() => {
    let filtered = payments;

    if (statusFilter !== 'همه') filtered = filtered.filter((p) => p.status === statusFilter);
    if (purchaseFilter !== 'همه') filtered = filtered.filter((p) => p.purchaseType === purchaseFilter);

    if (debouncedSearchTerm.trim() !== '') {
      filtered = filtered.filter((p) =>
        p.orderNumber.toLowerCase().includes(debouncedSearchTerm.trim().toLowerCase())
      );
    }

    if (sortConfig.key) {
      filtered = filtered.slice().sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        if (sortConfig.key === 'date') {
          aVal = new Date(aVal);
          bVal = new Date(bVal);
        }
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [payments, statusFilter, purchaseFilter, debouncedSearchTerm, sortConfig]);

  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPayments.slice(start, start + itemsPerPage);
  }, [filteredPayments, currentPage]);

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);

  function requestSort(key) {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  }

  function SortIcon({ columnKey }) {
    if (sortConfig.key !== columnKey) return null;
    if (sortConfig.direction === 'asc')
      return <i className="bi bi-arrow-up-short ms-1"></i>;
    return <i className="bi bi-arrow-down-short ms-1"></i>;
  }

  return (
<div
  dir="rtl"
  className="py-5"
  style={{
    minHeight: '100vh',
    fontFamily: 'Vazirmatn, sans-serif',
    background: 'linear-gradient(to right, #1c1f2f, #12141f)',
    padding: '2rem 1rem',
  }}
>
  <div
    className="container"
    style={{
      background: 'rgba(255, 255, 255, 0.1)',
      borderRadius: '1.5rem',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      boxShadow: 'inset 0 0 25px rgba(255, 255, 255, 0.1), 0 15px 35px rgba(0,0,0,0.4)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      padding: '1rem',
    }}
  >

      <div
        className="card shadow-lg rounded-4"
        style={{
          border: 'none',
          backgroundColor: '#fff',
          boxShadow: '0 10px 30px rgba(0,0,0,0.07)',
        }}
      >
        {/* هدر */}
        <div
  className="card-header"
  style={{
    backgroundColor: '#4B6CB7',
    backgroundImage: 'linear-gradient(315deg, #4B6CB7 0%, #182848 74%)',
    color: 'white',
    borderTopLeftRadius: '1rem',
    borderTopRightRadius: '1rem',
    padding: '1.25rem 1.5rem',
    fontWeight: '700',
    fontSize: '1.6rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  }}
>
  {/* خط اول: عنوان با آیکون */}
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="36"
      height="36"
      fill="currentColor"
      className="bi bi-wallet2"
      viewBox="0 0 16 16"
      style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.15))' }}
    >
      <path d="M12 1a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h8zm0 1H4a1 1 0 0 0-1 1v2h10V3a1 1 0 0 0-1-1z" />
    </svg>
    سابقه پرداخت‌ها
  </div>

  {/* خط دوم: فیلترها و جستجو */}
  <div className="ms-auto d-flex gap-3 flex-wrap align-items-center">
  {/* فیلتر وضعیت */}
  <div className="d-flex align-items-center gap-2" style={{ whiteSpace: 'nowrap' }}>
    <label htmlFor="statusFilter" className="form-label mb-0 fw-semibold text-white" style={{ fontSize: '1rem' }}>
      فیلتر وضعیت:
    </label>
    <select
      id="statusFilter"
      className="form-select form-select-sm"
      style={{
        minWidth: 120,
        backgroundColor: 'rgba(255,255,255,0.85)',
        border: '1px solid rgba(255,255,255,0.6)',
        borderRadius: '0.4rem',
        padding: '0.25rem 0.5rem',
        color: '#333',
        transition: 'border-color 0.3s ease',
      }}
      value={statusFilter}
      onChange={(e) => {
        setStatusFilter(e.target.value);
        setCurrentPage(1);
      }}
      onFocus={(e) => (e.target.style.borderColor = '#4B6CB7')}
      onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.6)')}
    >
      <option>همه</option>
      <option>موفق</option>
      <option>ناموفق</option>
    </select>
  </div>

  {/* فیلتر نوع خرید */}
  <div className="d-flex align-items-center gap-2" style={{ whiteSpace: 'nowrap' }}>
    <label htmlFor="purchaseFilter" className="form-label mb-0 fw-semibold text-white" style={{ fontSize: '1rem' }}>
      نوع خرید:
    </label>
    <select
      id="purchaseFilter"
      className="form-select form-select-sm"
      style={{
        minWidth: 140,
        backgroundColor: 'rgba(255,255,255,0.85)',
        border: '1px solid rgba(255,255,255,0.6)',
        borderRadius: '0.4rem',
        padding: '0.25rem 0.5rem',
        color: '#333',
        transition: 'border-color 0.3s ease',
      }}
      value={purchaseFilter}
      onChange={(e) => {
        setPurchaseFilter(e.target.value);
        setCurrentPage(1);
      }}
      onFocus={(e) => (e.target.style.borderColor = '#4B6CB7')}
      onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.6)')}
    >
      <option>همه</option>
      <option>خرید آزمون</option>
      <option>خرید اشتراک</option>
      <option>نقشه شناخت</option>
      <option>کلید</option>
    </select>
  </div>

  {/* جستجو شماره سفارش با آیکون */}
  <div
    className="d-flex align-items-center gap-2"
    style={{ whiteSpace: 'nowrap', position: 'relative', minWidth: 220 }}
  >
    <label htmlFor="searchInput" className="form-label mb-0 fw-semibold text-white" style={{ fontSize: '1rem' }}>
      جستجو شماره سفارش:
    </label>
    <div style={{ position: 'relative', width: '100%'}}>
      <input
        id="searchInput"
        type="search"
        className="form-control form-control-sm"
        placeholder="مثال: INV-20250719"
        style={{
          paddingRight: '2rem',
          backgroundColor: 'rgba(255,255,255,0.85)',
          border: '1px solid rgba(255,255,255,0.6)',
          borderRadius: '0.4rem',
          padding: '0.25rem 0.5rem',
          color: '#333',
          transition: 'border-color 0.3s ease',
          width: '100%',
        }}
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setCurrentPage(1);
        }}
        onFocus={(e) => (e.target.style.borderColor = '#4B6CB7')}
        onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.6)')}
      />
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        fill="#4B6CB7"
        viewBox="0 0 16 16"
        style={{
          position: 'absolute',
          top: '50%',
          left: '0.5rem',
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
        }}
      >
        <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.415l-3.85-3.85zm-5.242 1.105a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" />
      </svg>
    </div>
  </div>
</div>

</div>


        {/* بدنه جدول */}
        <div className="card-body p-0">
          {loading ? (
            <div className="d-flex justify-content-center align-items-center" style={{ height: 180 }}>
              <div className="spinner-border text-primary" role="status" style={{ width: 36, height: 36 }}>
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : filteredPayments.length === 0 ? (
            <p className="text-center text-muted fs-5 py-5">هیچ پرداختی با این مشخصات یافت نشد.</p>
          ) : (
            <div
              className="table-responsive rounded-3 border border-2 border-primary-subtle"
              style={{ boxShadow: '0 0 15px rgb(75 108 183 / 0.15)' }}
            >
              <table className="table table-hover align-middle mb-0" style={{ minWidth: 720 }}>
                <thead className="table-light text-primary fw-semibold" style={{ fontSize: '0.95rem' }}>
                  <tr>
                    <th
                      onClick={() => requestSort('orderNumber')}
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                      title="مرتب سازی"
                    >
                      شماره سفارش <SortIcon columnKey="orderNumber" />
                    </th>
                    <th
                      onClick={() => requestSort('amount')}
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                      title="مرتب سازی"
                    >
                      مبلغ <SortIcon columnKey="amount" />
                    </th>
                    <th
                      onClick={() => requestSort('date')}
                      style={{ cursor: 'pointer', userSelect: 'none' }}
                      title="مرتب سازی"
                    >
                      تاریخ پرداخت <SortIcon columnKey="date" />
                    </th>
                    <th>نوع خرید</th>
                    <th>وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPayments.map((p) => (
                    <tr
                      key={p.id}
                      style={{
                        cursor: 'default',
                        transition: 'background-color 0.25s ease',
                      }}
                      className="align-middle"
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(75,108,183,0.1)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td className="fw-semibold text-primary">{p.orderNumber}</td>
                      <td className="fw-bold text-success">{formatPrice(p.amount)}</td>
                      <td>{formatDate(p.date)}</td>
                      <td>{p.purchaseType}</td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* صفحه‌بندی */}
  {filteredPayments.length > 0 && (
  <div
    className="card-footer d-flex justify-content-center align-items-center"
    style={{
      fontSize: '0.95rem',
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderTop: '1px solid rgba(255, 255, 255, 0.15)',
      color: '#555',
      minHeight: 56,
      padding: '0.75rem 1.5rem',
      userSelect: 'none',
      fontWeight: 500,
    }}
  >
    <nav aria-label="صفحه بندی پرداخت‌ها">
      <ul className="pagination pagination-sm mb-0" style={{ gap: 4 }}>
        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
          <button
            className="page-link rounded-circle"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            aria-label="قبلی"
            style={{
              width: 32,
              height: 32,
              padding: 0,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <i className="bi bi-chevron-right"></i>
          </button>
        </li>

        {[...Array(totalPages)].map((_, i) => {
          const pageNum = i + 1;
          return (
            <li
              key={pageNum}
              className={`page-item ${currentPage === pageNum ? 'active' : ''}`}
            >
              <button
                className="page-link rounded-3 px-3"
                onClick={() => setCurrentPage(pageNum)}
                aria-current={currentPage === pageNum ? 'page' : undefined}
                style={{ fontWeight: currentPage === pageNum ? '700' : '500' }}
              >
                {pageNum}
              </button>
            </li>
          );
        })}

        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
          <button
            className="page-link rounded-circle"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            aria-label="بعدی"
            style={{
              width: 32,
              height: 32,
              padding: 0,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <i className="bi bi-chevron-left"></i>
          </button>
        </li>
      </ul>
    </nav>
  </div>
)}


      </div>
    </div>
    </div>
    
  );
}
