'use client';

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { useRouter } from "next/navigation";
import axios from 'axios';
import { FiTrash2 } from 'react-icons/fi';
import { Bold } from 'lucide-react';
import { AiFillHome } from 'react-icons/ai';

const BulkSMSPage = () => {
const [rows, setRows] = useState([
  { id: "1", name: "", phone: "", exams: [] } // به جای examId و exam، آرایه exams داریم
]);
  const [focusedCell, setFocusedCell] = useState({ row: null, column: null });
  const [allExams, setAllExams] = useState([]);
  const [currentRowIndex, setCurrentRowIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [isFinishedFilter, setIsFinishedFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [sentExamIds, setSentExamIds] = useState([]);
  const [examCounts, setExamCounts] = useState({});

const router = useRouter();


const regenerateRowIds = (rowsWithoutId) => {
  return rowsWithoutId.map((row, index) => ({
    ...row,
    id: index + 1,
  }));
};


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

  useEffect(() => {
  const counts = {};
  allExams.forEach(exam => {
    const examId = exam.test?.id || "نامشخص";
    counts[examId] = (counts[examId] || 0) + 1;
  });
  setExamCounts(counts);
}, [allExams]);


  const handlePaste = (e) => {
  e.preventDefault(); // جلو paste شدن پیش‌فرض در input رو می‌گیریم

  const text = e.clipboardData.getData('text');
  const lines = text.split('\n');

  const newRows = lines
    .map((line) => {
      const [name, phone] = line.split('\t');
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

const getExamCounts = () => {
  const counts = {};

  allExams.forEach(exam => {
    // فرض می‌کنیم شناسه آزمون یکتا exam.test.id هست
    const examId = exam.test?.id || "نامشخص";
    counts[examId] = (counts[examId] || 0) + 1;
  });

  return counts;
};



// برای حذف تکراری‌ها و گرفتن لیست یونیک:
const uniqueExams = Object.keys(examCounts).map(id => ({
  id,
  count: examCounts[id],
  // اگر میخوای عنوان رو هم داشته باشی، باید از allExams یا records_filter بگیری:
  title: id // فعلاً عنوان رو همون id میذاریم
}));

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
    exam.status === 2 &&
    !sentExamIds.includes(exam.id) &&
    (!searchQuery || exam.test.id.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (genderFilter === "" || String(exam.profile?.is_male) === genderFilter)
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

  if (!exams.some(e => e.id === exam.id)) {
    exams.push({
      id: exam.id,
      code: exam.test?.id || "نامشخص",
      title: exam.test?.id || "نامشخص"
    });
    updated[currentRowIndex].exams = exams;
    setRows(updated);

    // کم کردن تعداد آزمون در examCounts
    setExamCounts(prev => {
      const newCounts = { ...prev };
      if (newCounts[exam.test?.id] > 0) {
        newCounts[exam.test?.id] -= 1;
        if (newCounts[exam.test?.id] === 0) {
          delete newCounts[exam.test?.id];
        }
      }
      return newCounts;
    });
  }

  closeModal();
};



const handleRemoveExam = (rowIndex, examId) => {
  const updated = [...rows];
  const removed = updated[rowIndex].exams.find(exam => exam.id === examId);
  updated[rowIndex].exams = updated[rowIndex].exams.filter(exam => exam.id !== examId);
  setRows(updated);

  if (removed) {
    setExamCounts(prev => {
      const newCounts = { ...prev };
      newCounts[removed.code] = (newCounts[removed.code] || 0) + 1;
      return newCounts;
    });
  }
};



const handleDeleteRow = (index) => {
  const updated = [...rows];
  updated.splice(index, 1);
  setRows(regenerateRowIds(updated));
};

const handleAddRow = () => {
  const newRows = [...rows, { name: "", phone: "", exams: [] }];
  setRows(regenerateRowIds(newRows));
};




  const convertPersianToEnglish = (str) => {
  const persianNumbers = [/۰/g, /۱/g, /۲/g, /۳/g, /۴/g, /۵/g, /۶/g, /۷/g, /۸/g, /۹/g];
  const englishNumbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  let result = str;
  persianNumbers.forEach((regex, i) => {
    result = result.replace(regex, englishNumbers[i]);
  });
  return result;
};

const validExamIds = [];

rows.forEach(row => {
  row.exams.forEach(exam => {
    // اینجا باید شرطی بذاری که فقط آزمون‌هایی که وضعیت مجاز دارند را بپذیریم
    // مثلا اگر status = 2 یعنی انجام نشده (در کد تو)، پس قبولش کنیم
    const examObj = allExams.find(a => a.id === exam.id);
    if (examObj && examObj.status === 2) { 
      if (!validExamIds.includes(exam.id)) {
        validExamIds.push(exam.id);
      }
    }
  });
});

const isPersianText = (text) => /^[\u0600-\u06FF\s]+$/.test(text);

const handleSendSMS = async () => {
  const token = localStorage.getItem("loginToken");
  if (!token) {
    alert("توکن ورود موجود نیست. لطفاً دوباره وارد شوید.");
    return;
  }

  const validRows = rows.filter(r => r.name && r.phone);
  if (validRows.length === 0) {
    alert("حداقل یک ردیف معتبر با نام و شماره همراه وارد کنید.");
    return;
  }

  const receivers = [];

  for (let row of validRows) {
    const name = row.name.trim();
    const mobile = convertPersianToEnglish(row.phone).trim();

    if (!isPersianText(name)) {
      alert(`نام "${name}" باید فقط شامل حروف فارسی باشد.`);
      return;
    }

    if (!/^09\d{9}$/.test(mobile)) {
      alert(`شماره "${row.phone}" معتبر نیست. لطفاً شماره همراه را درست وارد کنید.`);
      return;
    }

    receivers.push({ name, mobile });
  }

  const ids = rows
    .flatMap(row => row.exams.map(exam => exam.id))
    .filter((id, index, self) => self.indexOf(id) === index);

const payload = { receivers, ids: validExamIds };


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

// خالی کردن ردیف‌هایی که آزمون معتبر داشتند و ارسال شده‌اند
const updatedRows = rows.map((row) => {
  const hasSentExam = row.exams.some(exam => validExamIds.includes(exam.id));
  if (hasSentExam) {
    return { ...row, name: "", phone: "", exams: [] };
  }
  return row;
});
setRows(regenerateRowIds(updatedRows));

// ذخیره آزمون‌هایی که ارسال شده‌اند در استیت
setSentExamIds(prev => [...new Set([...prev, ...validExamIds])]);

  } catch (err) {
    console.error("خطا در ارسال:", err);
    alert("❌ ارسال پیامک با خطا مواجه شد: " + err.message);
  }
};





  return (
    <div style={{
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
    paddingTop: '3rem',
    paddingBottom: '3rem'
  }}>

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
    <div dir='rtl' style={{
  maxWidth: '900px',
  margin: '3rem auto',
  padding: '2rem',
  fontFamily: 'inherit',
  color: '#f1f1f1',
  background: 'linear-gradient(90deg, #2c3e50 0%, #425a72 48%, #84a98c)',
  borderRadius: '20px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255, 255, 255, 0.18)',
}}>

  <p style={{
  fontSize: '1rem',
  fontWeight: "bold",
  color: '#e0e0e0',
  background: 'rgba(255,255,255,0.05)',
  padding: '1rem',
  borderRadius: '12px',
  marginBottom: '1.5rem',
  lineHeight: '1.8',
  textAlign: 'justify',
}}>
  در این صفحه می‌توانید یک لیست از کاربران را وارد کرده و برای آن‌ها آزمون‌های خاصی را انتخاب کرده و پیامک ارسال کنید.  
  با استفاده از جدول زیر می‌توانید ردیف‌های جدید اضافه کرده، آزمون انتخاب کنید و در نهایت پیامک را به صورت گروهی ارسال نمایید.  
  جهت سهولت، می‌توانید از اکسل مستقیماً اطلاعات را با «کپی/پیست» وارد کنید.  
  <strong>توجه:</strong> نام وارد شده باید حتماً به زبان فارسی باشد.
</p>


      <h3 style={{ textAlign: 'center', marginBottom: '2rem', fontWeight: '600' }}>
        ارسال پیامک گروهی آزمون
      </h3>

      <table style={{
        width: '100%',
        borderCollapse: 'separate',
        borderSpacing: '0 12px',
        fontSize: '0.95rem'
      }}>
        <thead>
          <tr style={{ textAlign: 'center'}}>
            <th style={{ padding: '12px 10px' }}>شناسه</th>
            <th style={{ padding: '12px 10px' }}>نام</th>
            <th style={{ padding: '12px 10px' }}>شماره همراه</th>
            <th style={{ padding: '12px 10px' }}>آزمون</th>
            <th style={{ padding: '12px 10px' }}>عملیات</th>
          </tr>
        </thead>
        <tbody>
            <tr>
    <td colSpan="5">
      <div style={{
        height: '1px',
        width: '90%',
        margin: '0 auto 12px auto',
        background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.4), transparent)'
      }}></div>
    </td>
  </tr>
          {rows.map((row, index) => (
            <tr key={index} style={{
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.25)',
              transition: 'background 0.3s ease',
              userSelect: 'none',
              borderRadius:"20px"
            }}>
              <td style={{ padding: '10px' }}>
      <input
  style={inputStyle}
  value={row.id}
  disabled
/>


              </td>
              <td style={{ padding: '10px' }}>
                <input
                  style={inputStyle}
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
              <td style={{ padding: '10px' }}>
                <input
                  style={inputStyle}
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
              <td style={{ padding: '10px', maxWidth: '220px' }}>
                {row.exams && row.exams.length > 0 ? (
                  row.exams.map((exam) => (
                    <div key={exam.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '4px 8px',
                      marginBottom: '6px',
                      borderRadius: '8px',
                          background: 'transparent',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                      fontSize: '0.95rem',
                      userSelect: 'text',
                    }}>
                      <button
                        onClick={() => handleRemoveExam(index, exam.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#e55353',
                          fontWeight: '700',
                          cursor: 'pointer',
                          fontSize: '1.1rem',
                          lineHeight: 1,
                          padding: '0 10px',
                          marginLeft: '8px',
                        }}
                        title="حذف آزمون"
                      >
                        &times;
                      </button>
                      <span>{exam.code}</span>
                    </div>
                  ))
                ) : (
                  <em style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '0.9rem', }}>انتخاب نشده</em>
                )}
              </td>
              <td style={{ padding: '10px', whiteSpace: 'nowrap' }}>
                <button
                  onClick={() => openModal(index)}
                  style={primaryButtonStyle}
                >
                  انتخاب آزمون
                </button>
                {(row.id || row.name || row.phone) && (
                  <button
                    onClick={() => handleDeleteRow(index)}
                    style={{ ...secondaryButtonStyle, marginLeft: '8px', marginRight: "10px" }}
                    title="حذف ردیف"
                  >
                    <FiTrash2 />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: '1.8rem', display: 'flex', justifyContent: 'center', gap: '12px' }}>
        <button onClick={handleAddRow} style={secondaryButtonStyles}>افزودن ردیف</button>
        <button onClick={handleSendSMS} style={successButtonStyle}>ارسال پیامک</button>
      </div>


      {showModal && (
        <div style={modalOverlayStyle} onClick={closeModal}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <h4 className='mx-auto'>انتخاب آزمون</h4>
              <button onClick={closeModal} style={closeButtonStyle} aria-label="بستن">&times;</button>
            </div>

            <div style={{ marginBottom: '1rem', display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="جستجوی عنوان یا کد آزمون"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={inputS}
              />
              <select
                value={genderFilter}
                onChange={e => setGenderFilter(e.target.value)}
                style={inputS}
              >
                <option value="">جنسیت</option>
                <option value="true">مرد</option>
                <option value="false">زن</option>
              </select>
              <select
                value={isFinishedFilter}
                onChange={e => setIsFinishedFilter(e.target.value)}
                style={inputS}
              >
                <option value="">همه</option>
                <option value="false">انجام نشده</option>
                <option value="true">انجام شده</option>
              </select>
            </div>

            <div style={{ maxHeight: '240px', overflowY: 'auto' }}>
  {Object.keys(examCounts).length > 0 ? (
  Object.keys(examCounts).map(id => (
    <button
      key={id}
      onClick={() => {
        const examObj = allExams.find(e => e.test?.id === id);
        if (examObj) handleSelectExam(examObj);
      }}
      style={examButtonStyle}
    >
      {id} ({examCounts[id]})
    </button>
  ))
) : (
  <p style={{ textAlign: 'center', color: '#666' }}>آزمونی یافت نشد.</p>
)}

</div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
};

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: '14px',
  border: '1px solid rgba(0,0,0,0.1)',
  outline: 'none',
  background: 'rgba(255, 255, 255, 0.4)',
  transition: 'all 0.3s ease',
  fontSize: '0.95rem',
  fontWeight: '500',
  color: '#1a1a1a',
  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
  backdropFilter: 'blur(3px)',
  fontFamily: 'inherit',
  textAlign: "center"
};


const selectStyle = {
  ...inputStyle,
  cursor: 'pointer',
};

const primaryButtonStyle = {
  padding: '10px 20px',
  borderRadius: '14px',
  background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
  color: '#fff',
  fontWeight: '600',
  border: 'none',
  cursor: 'pointer',
  boxShadow: '0 6px 14px rgba(59, 130, 246, 0.35)',
  transition: 'transform 0.2s ease, box-shadow 0.3s ease',
};

const secondaryButtonStyle = {
  padding: '10px 18px',
  borderRadius: '14px',
  border: '1.5px solid rgba(229, 62, 62, 0.7)',
  background: 'transparent',
  color: '#e53e3e',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
};

const secondaryButtonStyles = {
  padding: '10px 18px',
  borderRadius: '14px',
  border: '1.5px solid rgba(74, 84, 100, 0.77)',
  background: 'rgba(31, 37, 46, 0.85)',
  color: 'white',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
};


const successButtonStyle = {
  padding: '10px 22px',
  borderRadius: '14px',
  background: 'linear-gradient(135deg, #10b981, #059669)',
  color: '#fff',
  fontWeight: '600',
  border: 'none',
  cursor: 'pointer',
  boxShadow: '0 6px 14px rgba(16, 185, 129, 0.35)',
  transition: 'transform 0.2s ease, box-shadow 0.3s ease',
};


const examButtonStyle = {
  width: '100%',
  margin: '6px 0',
  padding: '10px 12px',
  borderRadius: '12px',
  border: '1px solid rgba(59, 130, 246, 0.6)',
  background: 'rgba(59, 130, 246, 0.1)',
  color: '#1e3a8a',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
};


const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'end',
  justifyContent: 'center',
  zIndex: 9999,
  animation: 'fadeIn 0.3s ease-in-out',
};

const inputS = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: '14px',
  border: '1px solid rgba(0,0,0,0.1)',
  outline: 'none',
  background: 'rgba(230, 230, 230, 0.99)',
  transition: 'all 0.3s ease',
  fontSize: '0.95rem',
  fontWeight: '500',
  color: '#1a1a1a',
  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
  backdropFilter: 'blur(3px)',
  fontFamily: 'inherit',
}



const modalContentStyle = {
  background: '#84a98c',
  // backdropFilter: 'blur(16px)',
  // WebkitBackdropFilter: 'blur(16px)',
  borderRadius: '16px',
  width: '90%',
  maxWidth: '560px',
  padding: '1.8rem',
  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.08)', // بسیار ملایم
  border: '1px solid rgba(255,255,255,0.25)',
  color: '#1a1a1a',
  animation: 'slideUp 0.3s ease-in-out',
};



const modalHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '1.2rem',
  fontWeight: '700',
  fontSize: '1.4rem',
  color: '#fff',
};

const closeButtonStyle = {
  background: 'transparent',
  border: 'none',
  fontSize: '1.4rem',
  cursor: 'pointer',
  color: '#333',
  transition: 'color 0.2s',
};


export default BulkSMSPage;