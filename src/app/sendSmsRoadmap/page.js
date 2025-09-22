"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiTrash2 } from "react-icons/fi";
import Swal from "sweetalert2";
import { AiFillHome } from "react-icons/ai";
import { useRouter } from "next/navigation";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const BulkSMSPage = () => {
  const router = useRouter();

  const [rows, setRows] = useState([
    { id: "1", name: "", phone: "", exams: [] },
  ]);
  const [focusedCell, setFocusedCell] = useState({ row: null, column: null });
  const [allExams, setAllExams] = useState([]); // roadmap items from API
  const [selectedRoadmapIds, setSelectedRoadmapIds] = useState([]); // numeric ids selected across rows
  const [currentRowIndex, setCurrentRowIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [isFinishedFilter, setIsFinishedFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const onlyPersian = (text) => text.replace(/[^ \u0600-\u06FF]/g, "");

  const regenerateRowIds = (rowsWithoutId) => {
    return rowsWithoutId.map((row, index) => ({
      ...row,
      id: String(index + 1),
    }));
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const token = localStorage.getItem("loginToken");
      if (!token) throw new Error("توکن ورود موجود نیست");

      const res = await axios.get(`${API_BASE}/roadmap/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAllExams(
        Array.isArray(res.data?.results?.roadmaps)
          ? res.data.results.roadmaps
          : [],
      );
    } catch (error) {
      console.error("خطا در دریافت آزمون‌ها:", error);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text") || "";
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length === 0) return;

    const updated = [...rows];
    const start =
      typeof focusedCell.row === "number" ? focusedCell.row : rows.length;

    lines.forEach((line, i) => {
      const cols = line.split("\t").map((c) => c.trim());
      let id = "";
      let name = "";
      let phone = "";

      if (cols.length >= 3) {
        id = cols[0];
        name = onlyPersian(cols[1]);
        phone = cols[2];
      } else if (cols.length === 2) {
        name = onlyPersian(cols[0]);
        phone = cols[1];
      } else if (cols.length === 1) {
        phone = cols[0];
      }

      const newRow = {
        id: id || String(start + i + 1),
        name: name || "",
        phone: phone || "",
        exams: [],
      };

      const targetIndex = start + i;
      if (updated[targetIndex]) {
        updated[targetIndex] = { ...updated[targetIndex], ...newRow };
      } else {
        updated.push(newRow);
      }
    });

    setRows(regenerateRowIds(updated));
  };

  // get available roadmaps (one item per roadmap), excluding those already selected
  const getAvailableRoadmaps = () => {
    if (!Array.isArray(allExams) || allExams.length === 0) return [];

    const available = allExams
      .filter((roadmap) => {
        const noSms = roadmap.sms == null;
        const notFinished = roadmap.is_finished === false;
        const notInWaitlist = roadmap.in_sms_sending_waitlist === false;
        const statusIsTwo = Number(roadmap.status) === 2;
        return noSms && notFinished && notInWaitlist && statusIsTwo;
      })
      .map((roadmap) => ({
        roadmapId: roadmap.id, // numeric id expected by backend
        roadmapTitle:
          roadmap.roadmap?.title || roadmap.title || `roadmap-${roadmap.id}`,
        roadmapToken: roadmap.token,
      }))
      // exclude already selected roadmapIds
      .filter((r) => !selectedRoadmapIds.includes(Number(r.roadmapId)));

    let filtered = available;
    if (searchQuery) {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter((r) =>
        (r.roadmapTitle + "").toLowerCase().includes(q),
      );
    }

    return filtered;
  };

  const openModal = (index) => {
    setCurrentRowIndex(index);
    setSearchQuery("");
    setGenderFilter("");
    setIsFinishedFilter("");
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  // store numeric roadmapId as exam.id (integer) — server expects integers
  const handleSelectRoadmap = (r) => {
    if (currentRowIndex == null) return;
    const updated = [...rows];
    const exams = updated[currentRowIndex].exams || [];

    const roadmapNumericId = Number(r.roadmapId);
    if (!Number.isInteger(roadmapNumericId)) {
      console.warn("roadmapId is not integer:", r.roadmapId);
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: "شناسه نقشه نامعتبر است.",
      });
      return;
    }

    if (!exams.some((e) => Number(e.id) === roadmapNumericId)) {
      exams.push({
        id: roadmapNumericId, // integer id
        code: r.roadmapToken || String(roadmapNumericId),
        title: r.roadmapTitle || "نقشه شناخت",
      });
    }

    updated[currentRowIndex].exams = exams;
    setRows(updated);

    // اضافه کردن به لیست انتخاب‌شده‌ها تا دیگران نتونن انتخابش کنن
    setSelectedRoadmapIds((prev) => {
      if (prev.includes(roadmapNumericId)) return prev;
      return [...prev, roadmapNumericId];
    });

    closeModal();
  };

  // وقتی از یک ردیف حذف میکنیم => آن roadmap دوباره آزاد باشد (از selectedRoadmapIds حذف شود)
  const handleRemoveExam = (rowIndex, examId) => {
    const updated = [...rows];
    const removed = updated[rowIndex].exams[examIdx];
    updated[rowIndex].exams = (updated[rowIndex].exams || []).filter(
      (exam) => Number(exam.id) !== Number(examId),
    );
    setRows(updated);

    setSelectedRoadmapIds((prev) =>
      prev.filter((id) => Number(id) !== Number(examId)),
    );
  };

  const handleDeleteRow = (index) => {
    const updated = [...rows];
    // قبل از حذف ردیف، اگه نقشه‌ای انتخاب شده بود، از selectedRoadmapIds حذفش کن
    const removed = updated[index];
    const removedIds = (removed?.exams || []).map((e) => Number(e.id));
    if (removedIds.length > 0) {
      setSelectedRoadmapIds((prev) =>
        prev.filter((id) => !removedIds.includes(Number(id))),
      );
    }

    updated.splice(index, 1);
    setRows(regenerateRowIds(updated));
  };

  const handleAddRow = () => {
    const newRows = [...rows, { id: "", name: "", phone: "", exams: [] }];
    setRows(regenerateRowIds(newRows));
  };

  const convertPersianToEnglish = (str) => {
    if (typeof str !== "string") return str;
    const persianNumbers = [
      /۰/g,
      /۱/g,
      /۲/g,
      /۳/g,
      /۴/g,
      /۵/g,
      /۶/g,
      /۷/g,
      /۸/g,
      /۹/g,
    ];
    const englishNumbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    let result = str;
    persianNumbers.forEach((regex, i) => {
      result = result.replace(regex, englishNumbers[i]);
    });
    return result;
  };

  const isPersianText = (text) => /^[\u0600-\u06FF\s]+$/.test(text);

  const handleSendSMS = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) {
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: "توکن ورود موجود نیست. لطفاً دوباره وارد شوید.",
      });
      return;
    }

    const validRows = rows.filter(
      (r) => (r.name || "").trim() || (r.phone || "").trim(),
    );
    if (validRows.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "هشدار",
        text: "حداقل یک ردیف معتبر وارد کنید.",
      });
      return;
    }

    const receivers = [];
    for (const row of validRows) {
      const name = (row.name || "").trim();
      const mobile = convertPersianToEnglish((row.phone || "").trim());

      if (!name) {
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: `نام یکی از ردیف‌ها وارد نشده است.`,
        });
        return;
      }

      if (!isPersianText(name)) {
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: `نام "${name}" باید فقط شامل حروف فارسی باشد.`,
        });
        return;
      }

      if (!/^09\d{9}$/.test(mobile)) {
        Swal.fire({
          icon: "error",
          title: "خطا",
          text: `شماره "${row.phone}" معتبر نیست.`,
        });
        return;
      }

      receivers.push({ name, mobile });
    }

    // جمع‌آوری ids به صورت عددی و یکتا
    const ids = Array.from(
      new Set(
        rows.flatMap((r) =>
          (r.exams || [])
            .map((e) => Number(e.id))
            .filter((n) => Number.isInteger(n)),
        ),
      ),
    );

    // بررسی محدودیت‌های سرور
    if (ids.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "بدون نقشه",
        text: "هیچ نقشه‌ای برای ارسال انتخاب نشده است.",
      });
      return;
    }
    if (ids.length > 50) {
      Swal.fire({
        icon: "error",
        title: "خطا",
        text: "حداکثر تعداد نقشه برای ارسال ۵۰ مورد است.",
      });
      return;
    }

    const payload = { receivers, ids };

    try {
      const res = await fetch(`${API_BASE}/roadmap/share/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        throw new Error(`${res.status} - ${JSON.stringify(errorBody)}`);
      }

      // ارسال موفق — حالا آیتم‌های ارسال‌شده را از لیست allExams حذف کن
      setAllExams((prev) => prev.filter((r) => !ids.includes(Number(r.id))));

      // همینطور از selectedRoadmapIds حذفشون کن
      setSelectedRoadmapIds((prev) =>
        prev.filter((id) => !ids.includes(Number(id))),
      );

      // و از rows هم پاکشون کن تا UI هم منعکس‌کننده باشه
      const cleanedRows = rows.map((r) => ({
        ...r,
        exams: (r.exams || []).filter((e) => !ids.includes(Number(e.id))),
      }));
      setRows(regenerateRowIds(cleanedRows));

      Swal.fire({
        icon: "success",
        title: "موفقیت",
        text: "پیامک با موفقیت ارسال شد ✅",
        timer: 2500,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error("خطا در ارسال:", err);
      Swal.fire({
        icon: "error",
        title: "خطا در ارسال پیامک",
        text: err.message || "خطا رخ داد",
      });
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
        paddingTop: "3rem",
        paddingBottom: "3rem",
      }}
    >
      <button
        onClick={() => router.push("/")}
        className="position-fixed d-flex justify-content-center align-items-center"
        style={{
          top: "30px",
          right: "30px",
          width: "55px",
          height: "55px",
          borderRadius: "50%",
          border: "2px solid #666",
          backgroundColor: "#fff",
          zIndex: 1050,
          boxShadow: "0 0 10px rgba(0,0,0,0.1)",
          cursor: "pointer",
        }}
        aria-label="خانه"
      >
        <AiFillHome size={24} />
      </button>

      <div
        dir="rtl"
        style={{
          maxWidth: "900px",
          margin: "3rem auto",
          padding: "2rem",
          fontFamily: "inherit",
          color: "#f1f1f1",
          background:
            "linear-gradient(90deg, #2c3e50 0%, #425a72 48%, #84a98c)",
          borderRadius: "20px",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.25)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid rgba(255, 255, 255, 0.18)",
        }}
      >
        <p
          style={{
            fontSize: "1rem",
            fontWeight: "bold",
            color: "#e0e0e0",
            background: "rgba(255,255,255,0.05)",
            padding: "1rem",
            borderRadius: "12px",
            marginBottom: "1.5rem",
            lineHeight: "1.8",
            textAlign: "justify",
          }}
        >
          در این صفحه می‌توانید یک لیست از کاربران را وارد کرده و برای آن‌ها
          نقشه‌های شناخت (roadmap) را انتخاب کرده و پیامک ارسال کنید. جهت سهولت،
          می‌توانید از اکسل مستقیماً اطلاعات را با «کپی/پیست» وارد کنید.
          <strong>توجه:</strong> نام وارد شده باید حتماً به زبان فارسی باشد.
        </p>

        <h3
          style={{
            textAlign: "center",
            marginBottom: "2rem",
            fontWeight: "600",
          }}
        >
          ارسال پیامک گروهی نقشه‌های شناخت
        </h3>

        <table
          style={{
            width: "100%",
            borderCollapse: "separate",
            borderSpacing: "0 12px",
            fontSize: "0.95rem",
          }}
        >
          <thead>
            <tr style={{ textAlign: "center" }}>
              <th style={{ padding: "12px 10px" }}>ردیف</th>
              <th style={{ padding: "12px 10px" }}>نام</th>
              <th style={{ padding: "12px 10px" }}>شماره همراه</th>
              <th style={{ padding: "12px 10px" }}>نقشه</th>
              <th style={{ padding: "12px 10px" }}>عملیات</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="5">
                <div
                  style={{
                    height: "1px",
                    width: "90%",
                    margin: "0 auto 12px auto",
                    background:
                      "linear-gradient(to right, transparent, rgba(255,255,255,0.4), transparent)",
                  }}
                />
              </td>
            </tr>

            {rows.map((row, index) => (
              <tr
                key={index}
                style={{
                  boxShadow: "0 4px 6px rgba(0,0,0,0.25)",
                  transition: "background 0.3s ease",
                  userSelect: "none",
                  borderRadius: "20px",
                }}
              >
                <td data-label="ردیف" style={{ padding: "10px" }}>
                  <input
                    className="id-input"
                    style={idInput}
                    value={row.id}
                    disabled
                  />
                </td>
                <td data-label="نام" style={{ padding: "10px" }}>
                  <input
                    style={inputStyle}
                    value={row.name}
                    onPaste={handlePaste}
                    onFocus={() =>
                      setFocusedCell({ row: index, column: "name" })
                    }
                    onChange={(e) => {
                      const updated = [...rows];
                      updated[index].name = onlyPersian(e.target.value); // ✅ فقط حروف فارسی
                      setRows(updated);
                    }}
                  />
                </td>
                <td data-label="شماره همراه" style={{ padding: "10px" }}>
                  <input
                    style={inputStyle}
                    value={row.phone}
                    onPaste={handlePaste}
                    onFocus={() =>
                      setFocusedCell({ row: index, column: "phone" })
                    }
                    onChange={(e) => {
                      const updated = [...rows];
                      updated[index].phone = e.target.value;
                      setRows(updated);
                    }}
                  />
                </td>
                <td
                  data-label="نقشه شناخت"
                  style={{ padding: "10px", maxWidth: "220px" }}
                >
                  {row.exams && row.exams.length > 0 ? (
                    row.exams.map((exam) => (
                      <div
                        key={String(exam.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",

                          padding: "4px 8px",
                          marginBottom: "6px",
                          borderRadius: "8px",
                          background: "transparent",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                          fontSize: "0.95rem",
                          userSelect: "text",
                        }}
                      >
                        <button
                          onClick={() => handleRemoveExam(index, exam.id)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#e55353",
                            fontWeight: "700",
                            cursor: "pointer",
                            fontSize: "1.1rem",
                            lineHeight: 1,
                            padding: "0 10px",
                            marginLeft: "8px",
                          }}
                          title="حذف نقشه"
                        >
                          ×
                        </button>
                        <span>{exam.title}</span>
                      </div>
                    ))
                  ) : (
                    <em
                      style={{
                        color: "rgba(255, 255, 255, 0.4)",
                        fontSize: "0.9rem",
                      }}
                    >
                      انتخاب نشده
                    </em>
                  )}
                </td>
                <td style={{ padding: "10px" }}>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "8px",
                      justifyContent: "center",
                    }}
                  >
                    <button
                      onClick={() => openModal(index)}
                      style={primaryButtonStyle}
                    >
                      انتخاب نقشه
                    </button>

                    {(row.id || row.name || row.phone) && (
                      <button
                        onClick={() => handleDeleteRow(index)}
                        style={{ ...secondaryButtonStyle, marginLeft: "8px" }}
                        title="حذف ردیف"
                      >
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div
          style={{
            marginTop: "1.8rem",
            display: "flex",
            justifyContent: "center",
            gap: "12px",
          }}
        >
          <button onClick={handleAddRow} style={secondaryButtonStyles}>
            افزودن ردیف
          </button>
          <button onClick={handleSendSMS} style={successButtonStyle}>
            ارسال پیامک
          </button>
        </div>

        {/* modal */}
        {showModal && (
          <div style={modalOverlayStyle} onClick={closeModal}>
            <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
              <div style={modalHeaderStyle}>
                <h4 className="mx-auto">انتخاب نقشه شناخت</h4>
                <button
                  onClick={closeModal}
                  style={closeButtonStyle}
                  aria-label="بستن"
                >
                  ×
                </button>
              </div>

              <div
                style={{ marginBottom: "1rem", display: "flex", gap: "8px" }}
              >
                <input
                  type="text"
                  placeholder="جستجو عنوان نقشه"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={inputS}
                />
                {/* <select value={genderFilter} onChange={e => setGenderFilter(e.target.value)} style={inputS}>
                  <option value="">جنسیت</option>
                  <option value="true">مرد</option>
                  <option value="false">زن</option>
                </select>
                <select value={isFinishedFilter} onChange={e => setIsFinishedFilter(e.target.value)} style={inputS}>
                  <option value="">همه</option>
                  <option value="false">انجام نشده</option>
                  <option value="true">انجام شده</option>
                </select> */}
              </div>

              <div style={{ maxHeight: "240px", overflowY: "auto" }}>
                {getAvailableRoadmaps().length > 0 ? (
                  getAvailableRoadmaps().map((r) => (
                    <button
                      key={String(r.roadmapId)}
                      onClick={() => handleSelectRoadmap(r)}
                      style={examButtonStyle}
                    >
                      {r.roadmapTitle}
                    </button>
                  ))
                ) : (
                  <p style={{ textAlign: "center", color: "#666" }}>
                    نقشه‌ای مطابق شرایط پیدا نشد.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      <style jsx>{`
        @media (max-width: 768px) {
          table,
          thead,
          tbody,
          th,
          td,
          tr {
            display: block !important;
          }

          thead {
            display: none !important;
          }

          tr {
            background: rgba(255, 255, 255, 0.05);
            margin-bottom: 1.5rem;
            padding: 1rem;
            border-radius: 12px;
          }

          td {
            padding: 10px 0 !important;
            text-align: right;
          }

          td:before {
            content: attr(data-label);
            font-weight: bold;
            display: block;
            color: #ccc;
            margin-bottom: 6px;
            font-size: 0.85rem;
          }

          .id-input {
            width: 100% !important;
            font-size: 1rem !important;
            padding: 10px !important;
          }
        }
      `}</style>
    </div>
  );
};

/* --- styles --- */
const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: "14px",
  border: "1px solid rgba(0,0,0,0.1)",
  outline: "none",
  background: "rgba(255, 255, 255, 0.9)",
  transition: "all 0.3s ease",
  fontSize: "0.95rem",
  fontWeight: "500",
  color: "#1a1a1a",
  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)",
  backdropFilter: "blur(3px)",
  fontFamily: "inherit",
  textAlign: "center",
};

const selectStyle = { ...inputStyle, cursor: "pointer" };
const primaryButtonStyle = {
  padding: "10px 20px",
  borderRadius: "14px",
  background: "linear-gradient(135deg, #3b82f6, #2563eb)",
  color: "#fff",
  fontWeight: "600",
  border: "none",
  cursor: "pointer",
  boxShadow: "0 6px 14px rgba(59,130,246,0.35)",
};
const secondaryButtonStyle = {
  padding: "10px 18px",
  borderRadius: "14px",
  border: "1.5px solid rgba(229,62,62,0.7)",
  background: "transparent",
  color: "#e53e3e",
  fontWeight: "600",
  cursor: "pointer",
};
const secondaryButtonStyles = {
  padding: "10px 18px",
  borderRadius: "14px",
  border: "1.5px solid rgba(74,84,100,0.77)",
  background: "rgba(31,37,46,0.85)",
  color: "white",
  fontWeight: "600",
  cursor: "pointer",
};
const successButtonStyle = {
  padding: "10px 22px",
  borderRadius: "14px",
  background: "linear-gradient(135deg,#10b981,#059669)",
  color: "#fff",
  fontWeight: "600",
  border: "none",
  cursor: "pointer",
};
const examButtonStyle = {
  width: "100%",
  margin: "6px 0",
  padding: "10px 12px",
  borderRadius: "12px",
  border: "1px solid rgba(59,130,246,0.6)",
  background: "rgba(59,130,246,0.1)",
  color: "#1e3a8a",
  fontWeight: "600",
  cursor: "pointer",
};

const idInput = {
  // width: "100%",
  width: "50px",
  padding: "10px 8px",
  borderRadius: "14px",
  border: "transparent",
  outline: "none",
  background: "rgba(229, 114, 26, 0.9)",
  // background: "none",

  transition: "all 0.3s ease",
  fontSize: "0.95rem",
  fontWeight: "500",
  color: "#fdfafaff",
  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)",
  backdropFilter: "blur(3px)",
  fontFamily: "inherit",
  textAlign: "center",
};

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  display: "flex",
  alignItems: "end",
  justifyContent: "center",
  zIndex: 9999,
  animation: "fadeIn 0.3s ease-in-out",
};
const inputS = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: "14px",
  border: "1px solid rgba(0,0,0,0.1)",
  outline: "none",
  background: "rgba(230,230,230,0.99)",
  fontSize: "0.95rem",
  fontWeight: "500",
  color: "#1a1a1a",
  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)",
};
const modalContentStyle = {
  background: "#84a98c",
  borderRadius: "16px",
  width: "90%",
  maxWidth: "560px",
  padding: "1.8rem",
  boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
  border: "1px solid rgba(255,255,255,0.25)",
  color: "#1a1a1a",
  animation: "slideUp 0.3s ease-in-out",
};
const modalHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "1.2rem",
  fontWeight: "700",
  fontSize: "1.4rem",
  color: "#fff",
};
const closeButtonStyle = {
  background: "transparent",
  border: "none",
  fontSize: "1.4rem",
  cursor: "pointer",
  color: "#333",
  transition: "color 0.2s",
};

export default BulkSMSPage;
