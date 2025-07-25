"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useSearchParams, useRouter } from "next/navigation";

const BulkSMSPage = () => {
  const [rows, setRows] = useState([]);
  const [availableTests, setAvailableTests] = useState([]);
  const [bulkInput, setBulkInput] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const res = await axios.get("https://api.braintest.ir/v1/tests/", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("loginToken")}`,
          },
        });
        setAvailableTests(res.data?.results || []);
      } catch (err) {
        console.error("خطا در دریافت لیست آزمون:", err);
        Swal.fire("خطا", "مشکلی در دریافت لیست آزمون‌ها رخ داد.", "error");
      }
    };

    fetchTests();
  }, []);

  const handleBulkPaste = () => {
    const lines = bulkInput.trim().split("\n");

    const newRows = lines.map((line) => {
      const [id, name, phone] = line.split("\t"); // یا "," اگر CSV باشه
      return { id: id?.trim(), name: name?.trim(), phone: phone?.trim(), testId: "" };
    });

    setRows((prev) => [...prev, ...newRows]);
    setBulkInput("");
  };

  const handleChange = (index, field, value) => {
    const updated = [...rows];
    updated[index][field] = value;
    setRows(updated);
  };

  return (
    <div className="container py-4" dir="rtl">
      <h3 className="mb-4">ارسال پیامک گروهی</h3>

      <textarea
        rows="5"
        value={bulkInput}
        onChange={(e) => setBulkInput(e.target.value)}
        placeholder="اطلاعات را از اکسل کپی و در اینجا جای‌گذاری کنید. (مثال: شناسه[TAB]نام[TAB]شماره)"
        className="form-control mb-3"
      />

      <button onClick={handleBulkPaste} className="btn btn-outline-primary mb-4">
        افزودن ردیف‌ها از کپی اکسل
      </button>

      {rows.length > 0 && (
        <div className="table-responsive">
          <table className="table table-bordered text-center align-middle">
            <thead>
              <tr>
                <th>شناسه</th>
                <th>نام</th>
                <th>شماره</th>
                <th>انتخاب آزمون</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      className="form-control"
                      value={row.id}
                      onChange={(e) => handleChange(idx, "id", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.name}
                      onChange={(e) => handleChange(idx, "name", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.phone}
                      onChange={(e) => handleChange(idx, "phone", e.target.value)}
                    />
                  </td>
                  <td>
                    <select
                      className="form-select"
                      value={row.testId}
                      onChange={(e) => handleChange(idx, "testId", e.target.value)}
                    >
                      <option value="">انتخاب آزمون</option>
                      {availableTests.map((test) => (
                        <option key={test.id} value={test.id}>
                          {test.title || test.name || test.id}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BulkSMSPage;
