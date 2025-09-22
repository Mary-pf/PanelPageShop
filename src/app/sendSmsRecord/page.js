"use client";

import React, { useState, useEffect } from "react";
import { FiTrash2 } from "react-icons/fi";
import { AiFillHome } from "react-icons/ai";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import axios from "axios";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const BulkSMSPage = () => {
  const [rows, setRows] = useState([{ id: 1, name: "", phone: "", exams: [] }]);
  const [focusedCell, setFocusedCell] = useState({ row: null, column: null });
  const [allExams, setAllExams] = useState([]);
  const [currentRowIndex, setCurrentRowIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [isFinishedFilter, setIsFinishedFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [examCounts, setExamCounts] = useState({});

  const router = useRouter();

  // گرفتن آزمون‌ها
  useEffect(() => {
    const fetchExams = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        if (!token) throw new Error("توکن ورود موجود نیست");

        const res = await axios.get(`${API_BASE}/record/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAllExams(res.data.results.records);
      } catch (error) {
        console.error("خطا در دریافت آزمون‌ها:", error);
      }
    };
    fetchExams();
  }, []);

  // محاسبه تعداد هر آزمون
  useEffect(() => {
    const counts = {};
    allExams.forEach((exam) => {
      const examId = exam.test?.id || "نامشخص";
      counts[examId] = (counts[examId] || 0) + 1;
    });
    setExamCounts(counts);
  }, [allExams]);

  const regenerateRowIds = (rowsWithoutId) =>
    rowsWithoutId.map((r, i) => ({ ...r, id: i + 1 }));

  const onlyPersian = (text) => text.replace(/[^ \u0600-\u06FF]/g, "");

  // پیست کردن اکسل
  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text");
    const lines = text.split("\n");
    const newRows = lines
      .map((line) => {
        const [name, phone] = line.split("\t");
        return {
          name: onlyPersian(name?.trim() || ""),
          phone: phone?.trim() || "",
          exams: [],
        };
      })
      .filter((r) => r.name || r.phone);

    const updated = [...rows];
    let start = focusedCell.row ?? rows.length;
    newRows.forEach((newRow, i) => {
      const targetIndex = start + i;
      if (updated[targetIndex])
        updated[targetIndex] = { ...updated[targetIndex], ...newRow };
      else updated.push(newRow);
    });
    setRows(regenerateRowIds(updated));
  };

  // Modal
  const openModal = (index) => {
    setCurrentRowIndex(index);
    setSearchQuery("");
    setGenderFilter("");
    setIsFinishedFilter("");
    setShowModal(true);
  };
  const closeModal = () => setShowModal(false);

  const getAvailableExams = () => {
    if (currentRowIndex === null) return [];

    // ✅ اول همه آزمون‌ها رو می‌گیریم
    let filtered = [...allExams];

    // ✅ فقط استاتوس 2
    filtered = filtered.filter(
      (exam) =>
        exam.status === 2 &&
        !exam.is_finished &&
        !exam.in_sms_sending_waitlist &&
        exam.sms === null,
    );

    // console.log("Exams after filtering:", filtered);
    // ✅ اگر توی ردیف دیگه انتخاب شده، حذف کن
    const selectedIdsOtherRows = rows
      .filter((_, i) => i !== currentRowIndex)
      .flatMap((r) => r.exams.map((e) => e.id));
    const selectedIdsCurrent = rows[currentRowIndex].exams.map((e) => e.id);
    const selected = [...selectedIdsOtherRows, ...selectedIdsCurrent];

    filtered = filtered.filter((exam) => !selected.includes(exam.id));

    // ✅ جستجو
    if (searchQuery) {
      filtered = filtered.filter((exam) =>
        exam.test?.id?.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // ✅ فیلتر جنسیت
    if (genderFilter !== "") {
      filtered = filtered.filter(
        (exam) => String(exam.profile?.is_male) === genderFilter,
      );
    }

    // ✅ فیلتر وضعیت پایان آزمون
    if (isFinishedFilter !== "") {
      filtered = filtered.filter(
        (exam) => String(exam.is_finished) === isFinishedFilter,
      );
    }

    // ✅ (اختیاری) اگر بخوای برای in_sms_sending_waitlist هم فیلتر جدا بزاری:
    // if (inSmsFilter !== "") {
    //   filtered = filtered.filter(exam => String(exam.in_sms_sending_waitlist) === inSmsFilter);
    // }

    // ✅ حالا گروه‌بندی برای شمارش
    const map = new Map();
    filtered.forEach((exam) => {
      const code = exam.test?.id || "نامشخص";
      if (map.has(code)) {
        map.get(code).count += 1;
      } else {
        map.set(code, { ...exam, count: 1 });
      }
    });

    return Array.from(map.values());
  };

  const handleSelectExam = (exam) => {
    const updated = [...rows];
    const exams = updated[currentRowIndex].exams || [];
    const countInRow = exams.filter((e) => e.id === exam.id).length;
    const maxAvailable = examCounts[exam.test?.id] || 1;

    if (countInRow < maxAvailable) {
      exams.push({
        id: exam.id,
        code: exam.test?.id || "نامشخص",
        title: exam.test?.id || "نامشخص",
      });
      updated[currentRowIndex].exams = exams;
      setRows(updated);
      setExamCounts((prev) => ({
        ...prev,
        [exam.test?.id]: (prev[exam.test?.id] || 1) - 1,
      }));
    }
    closeModal();
  };

  const handleRemoveExam = (rowIndex, examId, examIdx) => {
    const updated = [...rows];
    const removed = updated[rowIndex].exams[examIdx];
    updated[rowIndex].exams.splice(examIdx, 1);
    setRows(updated);
    if (removed)
      setExamCounts((prev) => ({
        ...prev,
        [removed.code]: (prev[removed.code] || 0) + 1,
      }));
  };

  const handleDeleteRow = (index) =>
    setRows(regenerateRowIds([...rows].filter((_, i) => i !== index)));
  const handleAddRow = () =>
    setRows(regenerateRowIds([...rows, { name: "", phone: "", exams: [] }]));

  const convertPersianToEnglish = (str) =>
    str.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

  const handleSendSMS = async () => {
    const token = localStorage.getItem("loginToken");
    if (!token) return;

    const validRows = rows.filter((r) => r.name && r.phone);
    if (!validRows.length) {
      Swal.fire({ icon: "error", title: "هیچ ردیفی برای ارسال وجود ندارد" });
      return;
    }

    const receivers = [];
    let ids = [];

    validRows.forEach((row) => {
      const name = row.name.trim();
      const mobile = convertPersianToEnglish(row.phone).trim();
      row.exams.forEach((exam) => {
        const examObj = allExams.find((e) => e.id === exam.id);
        if (
          examObj &&
          examObj.status === 2 &&
          !examObj.is_finished &&
          !examObj.in_sms_sending_waitlist
        ) {
          receivers.push({ name, mobile });
          ids.push(examObj.id);
        }
      });
    });

    ids = [...new Set(ids)]; // جلوگیری از ارسال تکراری

    if (!receivers.length || !ids.length) {
      Swal.fire({ icon: "error", title: "هیچ آزمونی برای ارسال انتخاب نشده" });
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/record/share/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ receivers, ids }),
      });
      if (!res.ok) throw new Error("خطا در ارسال");

      Swal.fire({
        icon: "success",
        title: "پیامک با موفقیت ارسال شد",
        timer: 2500,
        timerProgressBar: true,
        showConfirmButton: false,
      });

      // ✅ حذف ردیف‌هایی که ارسال شد
      const remainingRows = rows.filter((row) => !validRows.includes(row));
      setRows(regenerateRowIds(remainingRows)); // شماره‌ها مرتب شوند
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "خطا در ارسال پیامک",
        text: err.message,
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
        style={{
          position: "fixed",
          top: 30,
          right: 30,
          width: 55,
          height: 55,
          borderRadius: "50%",
          border: "2px solid #666",
          backgroundColor: "#fff",
          zIndex: 1050,
        }}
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
          آزمون‌های خاصی را انتخاب کرده و پیامک ارسال کنید. با استفاده از جدول
          زیر می‌توانید ردیف‌های جدید اضافه کرده، آزمون انتخاب کنید و در نهایت
          پیامک را به صورت گروهی ارسال نمایید. جهت سهولت، می‌توانید از اکسل
          مستقیماً اطلاعات را با «کپی/پیست» وارد کنید.
          <strong> توجه:</strong> نام وارد شده باید حتماً به زبان فارسی باشد.
        </p>

        <h3
          style={{
            textAlign: "center",
            marginBottom: "2rem",
            fontWeight: "600",
          }}
        >
          ارسال پیامک گروهی آزمون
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
              <th style={{ padding: "12px 10px" }}>آزمون</th>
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
                ></div>
              </td>
            </tr>

            {rows.map((row, index) => (
              <tr
                key={index}
                style={{
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.25)",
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
                      updated[index].name = onlyPersian(e.target.value);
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
                  data-label="آزمون"
                  style={{ padding: "10px", maxWidth: "220px" }}
                >
                  {row.exams && row.exams.length > 0 ? (
                    row.exams.map((exam, idx) => (
                      <div
                        key={`${exam.id}-${idx}`}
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
                          onClick={() => handleRemoveExam(index, exam.id, idx)}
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
                          title="حذف آزمون"
                        >
                          &times;
                        </button>
                        <span>{exam.code}</span>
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

                <td data-label="عملیات" style={{ padding: "10px" }}>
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
                      انتخاب آزمون
                    </button>

                    {(row.id || row.name || row.phone) && (
                      <button
                        onClick={() => handleDeleteRow(index)}
                        style={secondaryButtonStyle}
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

        {showModal && (
          <div style={modalOverlayStyle} onClick={closeModal}>
            <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
              <div style={modalHeaderStyle}>
                <h4 className="mx-auto">انتخاب آزمون</h4>
                <button
                  onClick={closeModal}
                  style={closeButtonStyle}
                  aria-label="بستن"
                >
                  &times;
                </button>
              </div>

              <div
                style={{ marginBottom: "1rem", display: "flex", gap: "8px" }}
              >
                <input
                  type="text"
                  placeholder="جستجوی عنوان یا کد آزمون"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={inputS}
                />
                {/* <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  style={inputS}
                >
                  <option value="">جنسیت</option>
                  <option value="true">مرد</option>
                  <option value="false">زن</option>
                </select>
                <select
                  value={isFinishedFilter}
                  onChange={(e) => setIsFinishedFilter(e.target.value)}
                  style={inputS}
                >
                  <option value="">همه</option>
                  <option value="false">انجام نشده</option>
                  <option value="true">انجام شده</option>
                </select> */}
              </div>

              <div style={{ maxHeight: "240px", overflowY: "auto" }}>
                {getAvailableExams().length > 0 ? (
                  getAvailableExams().map((exam) => (
                    <button
                      key={exam.test?.id}
                      onClick={() => handleSelectExam(exam)}
                      style={examButtonStyle}
                    >
                      {exam.test?.id} {exam.count > 1 ? `(${exam.count})` : ""}
                    </button>
                  ))
                ) : (
                  <p style={{ textAlign: "center", color: "#666" }}>
                    آزمونی یافت نشد.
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

const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: "14px",
  border: "1px solid rgba(0,0,0,0.1)",
  outline: "none",
  background: "rgba(255, 255, 255, 0.4)",
  transition: "all 0.3s ease",
  fontSize: "0.95rem",
  fontWeight: "500",
  color: "#1a1a1a",
  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)",
  backdropFilter: "blur(3px)",
  fontFamily: "inherit",
  textAlign: "center",
};

const selectStyle = {
  ...inputStyle,
  cursor: "pointer",
};

const primaryButtonStyle = {
  padding: "10px 20px",
  borderRadius: "14px",
  background: "linear-gradient(135deg, #3b82f6, #2563eb)",
  color: "#fff",
  fontWeight: "600",
  border: "none",
  cursor: "pointer",
  boxShadow: "0 6px 14px rgba(59, 130, 246, 0.35)",
  transition: "transform 0.2s ease, box-shadow 0.3s ease",
};

const secondaryButtonStyle = {
  padding: "10px 18px",
  borderRadius: "14px",
  border: "1.5px solid rgba(229, 62, 62, 0.7)",
  background: "transparent",
  color: "#e53e3e",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.3s ease",
};

const secondaryButtonStyles = {
  padding: "10px 18px",
  borderRadius: "14px",
  border: "1.5px solid rgba(74, 84, 100, 0.77)",
  background: "rgba(31, 37, 46, 0.85)",
  color: "white",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.3s ease",
};

const successButtonStyle = {
  padding: "10px 22px",
  borderRadius: "14px",
  background: "linear-gradient(135deg, #10b981, #059669)",
  color: "#fff",
  fontWeight: "600",
  border: "none",
  cursor: "pointer",
  boxShadow: "0 6px 14px rgba(16, 185, 129, 0.35)",
  transition: "transform 0.2s ease, box-shadow 0.3s ease",
};

const examButtonStyle = {
  width: "100%",
  margin: "6px 0",
  padding: "10px 12px",
  borderRadius: "12px",
  border: "1px solid rgba(59, 130, 246, 0.6)",
  background: "rgba(59, 130, 246, 0.1)",
  color: "#1e3a8a",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.3s ease",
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
  background: "rgba(230, 230, 230, 0.99)",
  transition: "all 0.3s ease",
  fontSize: "0.95rem",
  fontWeight: "500",
  color: "#1a1a1a",
  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)",
  backdropFilter: "blur(3px)",
  fontFamily: "inherit",
};

const modalContentStyle = {
  background: "#84a98c",
  // backdropFilter: 'blur(16px)',
  // WebkitBackdropFilter: 'blur(16px)',
  borderRadius: "16px",
  width: "90%",
  maxWidth: "560px",
  padding: "1.8rem",
  boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)", // بسیار ملایم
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
