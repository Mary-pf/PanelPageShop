"use client";

import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const SupportPage = () => {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({
    title: "",
    category: "technical",
    message: "",
  });
  const [activeTab, setActiveTab] = useState("all");
  const [editingId, setEditingId] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId) {
      const updatedTickets = tickets.map((t) =>
        t.id === editingId ? { ...t, ...form } : t
      );
      setTickets(updatedTickets);
      setEditingId(null);
    } else {
      const newTicket = {
        ...form,
        id: Date.now(),
        status: "در انتظار پاسخ",
        date: new Date().toLocaleString("fa-IR"),
      };
      setTickets([newTicket, ...tickets]);
    }

    setForm({ title: "", category: "technical", message: "" });
    setActiveTab("all");
  };

  const handleDelete = (id) => {
    const confirmed = confirm("آیا از حذف تیکت مطمئن هستید؟");
    if (!confirmed) return;

    setTickets((prev) => prev.filter((t) => t.id !== id));

    if (id === editingId) {
      setForm({ title: "", category: "technical", message: "" });
      setEditingId(null);
    }
  };

  const handleStatusChange = (id, newStatus) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
  };

  const filteredTickets =
    activeTab === "all"
      ? tickets
      : tickets.filter((t) => t.status === activeTab);

  return (
    <div className="container my-5" dir="rtl" 
    style={{ maxWidth: "720px" }}>
      <h2 className="mb-4 text-center fw-bold text-primary-emphasis">
        ارسال تیکت پشتیبانی
      </h2>

      {/* تب‌ها */}
      <ul className="nav nav-pills justify-content-center mb-4 gap-2">
        {[
          {
            key: "all",
            label: "همه تیکت‌ها",
            icon: "bi-card-list",
            count: tickets.length,
          },
          {
            key: "در انتظار پاسخ",
            label: "در انتظار پاسخ",
            icon: "bi-hourglass-split",
            count: tickets.filter((t) => t.status === "در انتظار پاسخ").length,
          },
          {
            key: "باز",
            label: "باز",
            icon: "bi-check-circle",
            count: tickets.filter((t) => t.status === "باز").length,
          },
          {
            key: "بسته",
            label: "بسته",
            icon: "bi-x-circle",
            count: tickets.filter((t) => t.status === "بسته").length,
          },
        ].map(({ key, label, icon, count }) => (
          <li key={key} className="nav-item">
            <button
              onClick={() => setActiveTab(key)}
              className={`nav-link rounded-pill d-flex align-items-center gap-2 px-3 py-2 fw-semibold ${
                activeTab === key
                  ? "active shadow-sm bg-primary text-white"
                  : "bg-light text-dark"
              }`}
              style={{
                transition: "all 0.3s",
                fontSize: "0.95rem",
              }}
            >
              <i className={`bi ${icon}`}></i>
              {label}
              <span className="badge bg-secondary ms-1">{count}</span>
            </button>
          </li>
        ))}
      </ul>

      {/* فرم ارسال/ویرایش تیکت */}
      <div
        className="card p-4 mb-5 shadow-sm border-0"
        style={{
          background: "linear-gradient(to right, #fdfbfb, #ebedee)",
          borderRadius: "1rem",
        }}
      >
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">
              عنوان تیکت
              </label>
            <input
              type="text"
              className="form-control rounded-3"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="مثلاً مشکل ورود به حساب"
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">دسته‌بندی</label>
            <select
              className="form-select rounded-3"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="technical">فنی</option>
              <option value="payment">مالی / پرداخت</option>
              <option value="other">سایر</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">متن پیام</label>
            <textarea
              className="form-control rounded-3"
              name="message"
              rows="5"
              value={form.message}
              onChange={handleChange}
              placeholder="پیام خود را وارد کنید..."
              required
            ></textarea>
          </div>

          <button className="btn btn-primary w-100 rounded-pill py-2 fs-5 shadow-sm">
            {editingId ? "ذخیره ویرایش" : "ارسال تیکت"}{" "}
            <i
              className={`bi ${
                editingId ? "bi-pencil-square" : "bi-send"
              } ms-2`}
            ></i>
          </button>
        </form>
      </div>

      {/* لیست تیکت‌ها */}
      {filteredTickets.length === 0 ? (
        <div className="alert alert-info text-center fs-5 rounded-3">
          تیکتی در این وضعیت وجود ندارد.
        </div>
      ) : (
        <div className="list-group">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="list-group-item mb-3 p-3 shadow-sm rounded-4 border-0"
              style={{
                background: "#f9f9f9",
                borderRight: `6px solid ${getStatusColorHex(ticket.status)}`,
              }}
            >
              <div className="d-flex justify-content-between align-items-center mb-2">
                <strong className="fs-5 text-dark">{ticket.title}</strong>
                <span
                  className={`badge bg-${getStatusColor(ticket.status)} px-3 py-2`}
                  style={{ fontSize: "0.85rem" }}
                >
                  {ticket.status}
                </span>
              </div>
              <div className="text-muted small mb-2">
                دسته‌بندی: {ticket.category}
              </div>
              <p className="mb-2">{ticket.message}</p>
              <div className="text-secondary small">{ticket.date}</div>

              {/* دکمه‌ها */}
              <div className="text-end mt-3 d-flex justify-content-end gap-2">
                <button
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                  onClick={() => {
                    setForm({
                      title: ticket.title,
                      category: ticket.category,
                      message: ticket.message,
                    });
                    setEditingId(ticket.id);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  <i className="bi bi-pencil me-1"></i> ویرایش
                </button>
                <button
                  className="btn btn-sm btn-outline-danger rounded-pill px-3"
                  onClick={() => handleDelete(ticket.id)}
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>

              {/* تغییر وضعیت */}
              <div className="mt-3 d-flex gap-2 flex-wrap">
                {["باز", "در انتظار پاسخ", "بسته"].map((status) => (
                  <button
                    key={status}
                    className={`btn btn-sm rounded-pill ${
                      ticket.status === status
                        ? "btn-secondary"
                        : "btn-outline-secondary"
                    }`}
                    onClick={() => handleStatusChange(ticket.id, status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const getStatusColor = (status) => {
  switch (status) {
    case "باز":
      return "success";
    case "در انتظار پاسخ":
      return "warning";
    case "بسته":
      return "secondary";
    default:
      return "light";
  }
};

const getStatusColorHex = (status) => {
  switch (status) {
    case "باز":
      return "#198754";
    case "در انتظار پاسخ":
      return "#ffc107";
    case "بسته":
      return "#6c757d";
    default:
      return "#dee2e6";
  }
};

export default SupportPage;
