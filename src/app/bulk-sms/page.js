'use client';

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import axios from 'axios';
import { FiTrash2 } from 'react-icons/fi';

const BulkSMSPage = () => {
const [rows, setRows] = useState([
  { id: "", name: "", phone: "", exams: [] } // به جای examId و exam، آرایه exams داریم
]);
  const [focusedCell, setFocusedCell] = useState({ row: null, column: null });
  const [allExams, setAllExams] = useState([]);
  const [currentRowIndex, setCurrentRowIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [isFinishedFilter, setIsFinishedFilter] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const token = localStorage.getItem("loginToken");
      if (!token) throw new Error("توکن ورود موجود نیست");

      const res = await axios.get("https://api.braintest.ir/v1/record/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setAllExams(res.data.results.records);
    } catch (error) {
      console.error("خطا در دریافت آزمون‌ها:", error);
    }
  };

  const handlePaste = (e) => {
  e.preventDefault(); // جلو paste شدن پیش‌فرض در input رو می‌گیریم

  const text = e.clipboardData.getData('text');
  const lines = text.split('\n');

  const newRows = lines
    .map((line) => {
      const [id, name, phone] = line.split('\t');
      return {
        id: id?.trim() || '',
        name: name?.trim() || '',
        phone: phone?.trim() || '',
        exam: null,
      };
    })
    .filter((r) => r.id || r.name || r.phone);

  const updated = [...rows];
  let start = focusedCell.row ?? rows.length;

  newRows.forEach((newRow, i) => {
    const targetIndex = start + i;
    if (updated[targetIndex]) {
      updated[targetIndex] = {
        ...updated[targetIndex],
        ...newRow,
      };
    } else {
      updated.push(newRow);
    }
  });

  setRows(updated);
};


  const getAvailableExams = () => {
  if (currentRowIndex === null) return [];

  // گرفتن همه آزمون‌هایی که در همه ردیف‌ها انتخاب شده‌اند (به جز ردیف فعلی)
  const selectedExamIdsInOtherRows = rows
    .filter((_, i) => i !== currentRowIndex)
    .flatMap(row => row.exams.map(exam => exam.id));

  // گرفتن همه آزمون‌هایی که در ردیف فعلی انتخاب شده‌اند
  const selectedExamIdsInCurrentRow = rows[currentRowIndex].exams.map(exam => exam.id);

  // ترکیب همه آزمون‌های انتخاب شده برای حذف از لیست
  const selectedExamIds = [...selectedExamIdsInOtherRows, ...selectedExamIdsInCurrentRow];

  return allExams
    .filter(exam => !selectedExamIds.includes(exam.id))
    .filter(exam =>
      (!searchQuery || exam.test.id.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (genderFilter === "" || String(exam.profile?.is_male) === genderFilter) &&
      (isFinishedFilter === "" || String(exam.is_finished) === isFinishedFilter)
    );
};



  const openModal = (index) => {
    setCurrentRowIndex(index);
    setSearchQuery("");
    setGenderFilter("");
    setIsFinishedFilter("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  
const handleSelectExam = (exam) => {
  const updated = [...rows];
  const exams = updated[currentRowIndex].exams || [];

  // اگر آزمون قبلاً انتخاب نشده بود، اضافه کن
  if (!exams.some(e => e.id === exam.id)) {
    exams.push({
      id: exam.id,
      code: exam.test?.id || "نامشخص",
      title: exam.test?.id || "نامشخص"
    });
  }
  
  updated[currentRowIndex].exams = exams;
  setRows(updated);
  closeModal();
};


const handleRemoveExam = (rowIndex, examId) => {
  const updated = [...rows];
  updated[rowIndex].exams = updated[rowIndex].exams.filter(exam => exam.id !== examId);
  setRows(updated);
};


  const handleDeleteRow = (index) => {
    const updated = [...rows];
    updated.splice(index, 1);
    setRows(updated);
  };

  const handleAddRow = () => {
  setRows([...rows, { id: "", name: "", phone: "", exams: [] }]);
};

  const handleSendSMS = async () => {
  const token = localStorage.getItem("loginToken");
  if (!token) {
    alert("توکن ورود موجود نیست. لطفاً دوباره وارد شوید.");
    return;
  }

  // ساخت آرایه receivers با فقط name و mobile
  const receivers = rows
    .filter(r => r.name && r.phone)  // فقط ردیف‌هایی که نام و شماره دارند
    .map(r => ({
      name: r.name,
      mobile: r.phone,
    }));

  // جمع کردن شناسه‌های یکتا آزمون‌ها از تمام ردیف‌ها
  const ids = rows
    .flatMap(row => row.exams.map(exam => exam.id))
    .filter((id, index, self) => self.indexOf(id) === index); // حذف تکراری‌ها

  const payload = {
    receivers,
    ids,
  };

  try {
    const res = await fetch("https://api.braintest.ir/v1/record/share/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorBody = await res.json();
      throw new Error(`${res.status} - ${JSON.stringify(errorBody)}`);
    }

    alert("✅ پیامک با موفقیت ارسال شد");
  } catch (err) {
    console.error("خطا در ارسال:", err);
    alert("❌ ارسال پیامک با خطا مواجه شد: " + err.message);
  }
};





  return (
    <div className="container mt-5">
      <h3 className="mb-4">ارسال پیامک گروهی آزمون</h3>

      <table className="table table-bordered text-center align-middle">
        <thead className="table-light">
          <tr>
            <th>ID</th>
            <th>نام</th>
            <th>شماره همراه</th>
            <th>آزمون</th>
            <th>عملیات</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td>
                <input
                  className="form-control"
                  value={row.id}
                  onPaste={handlePaste}
 onFocus={() => setFocusedCell({ row: index, column: 'id' })}
                  onChange={(e) => {
                    const updated = [...rows];
                    updated[index].id = e.target.value;
                    setRows(updated);
                  }}                />
              </td>
              <td>
                <input
                  className="form-control"
                  value={row.name}
                  onPaste={handlePaste}
  onFocus={() => setFocusedCell({ row: index, column: 'name' })}
                  onChange={(e) => {
                    const updated = [...rows];
                    updated[index].name = e.target.value;
                    setRows(updated);
                  }}
                />
              </td>
              <td>
                <input
                  className="form-control"
                  value={row.phone}
                  onPaste={handlePaste}
  onFocus={() => setFocusedCell({ row: index, column: 'phone' })}
                  onChange={(e) => {
                    const updated = [...rows];
                    updated[index].phone = e.target.value;
                    setRows(updated);
                  }}
                />
              </td>
<td>
  {row.exams && row.exams.length > 0 ? (
    row.exams.map((exam, i) => (
      <div key={exam.id} className="d-flex align-items-center justify-content-between gap-2 mb-1 border rounded px-2 py-1">
        <span>{exam.code}</span>
        <button
  className="btn btn-sm btn-outline-danger p-0"
  style={{ lineHeight: 1 }}
  onClick={() => handleRemoveExam(index, exam.id)} // اینجا index ردیف
  title="حذف آزمون"
>
  &times;
</button>

      </div>
    ))
  ) : (
    <em>انتخاب نشده</em>
  )}
</td>

              <td>
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => openModal(index)}
                >
                  انتخاب آزمون
                </button>
                {(row.id || row.name || row.phone) && (
                  <button
                    className="btn btn-outline-danger btn-sm ms-2"
                    onClick={() => handleDeleteRow(index)}
                  >
  <FiTrash2 />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="d-flex gap-3 mt-3">
        <button className="btn btn-secondary" onClick={handleAddRow}>
          افزودن ردیف
        </button>
        <button className="btn btn-success" onClick={handleSendSMS}>
          ارسال پیامک
        </button>
      </div>

      {/* Modal react-bootstrap */}
      <Modal show={showModal} onHide={closeModal} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>انتخاب آزمون</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form className="mb-3 d-flex gap-2">
            <Form.Control
              placeholder="جستجوی عنوان یا کد آزمون"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <Form.Select
              value={genderFilter}
              onChange={e => setGenderFilter(e.target.value)}
            >
              <option value="">جنسیت</option>
              <option value="true">مرد</option>
              <option value="false">زن</option>
            </Form.Select>
            <Form.Select
              value={isFinishedFilter}
              onChange={e => setIsFinishedFilter(e.target.value)}
            >
              <option value="">همه</option>
              <option value="false">انجام نشده</option>
              <option value="true">انجام شده</option>
            </Form.Select>
          </Form>

          {/* داخل مودال */}
{getAvailableExams().map(exam => (
  <Button
    key={exam.id}
    variant="outline-success"
    className="w-100 my-1"
    onClick={() => handleSelectExam(exam)}
  >
    {exam.test?.id}
  </Button>
))}


          {getAvailableExams().length === 0 && <p className="text-center">آزمونی یافت نشد.</p>}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default BulkSMSPage;
