"use client";

import React, { useEffect, useState } from "react";
import { Form, Card, Button } from "react-bootstrap";
import { Pencil, CheckLg, XLg } from "react-bootstrap-icons";
import axios from "axios";
import { useRouter } from "next/navigation";

const UserSettings = () => {
  const router = useRouter();

  const [clinicId, setClinicId] = useState("");
  const [userName, setUserName] = useState("");
  const [address, setAddress] = useState("");
  const [clinics, setClinics] = useState([]);

  const [editing, setEditing] = useState(false);
  const [initialData, setInitialData] = useState({});

  useEffect(() => {
    // بارگذاری لیست کلینیک‌ها مشابه کامپوننت CompleteProfile
    setClinics([
      { id: "0", name: "دیگر" },
      { id: "1", name: "کلینیک" },
      { id: "2", name: "مرکز مشاوره" },
      { id: "3", name: "روانشناس - روانپزشک" },
      { id: "4", name: "مدرسه - موسسه آموزشی" },
      { id: "5", name: "پایگاه سنجش" },
      { id: "6", name: "پژوهشگر" },
    ]);
  }, []);

  useEffect(() => {
    // بارگذاری اطلاعات کاربر از API
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        if (!token) {
          router.push("/");
          return;
        }

        const res = await axios.get("https://api.braintest.ir/v1/auth", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
                    timeout:100000
        });

        const data = res.data;
        setClinicId(String(data.category || ""));
        setUserName(data.name || "");
        setAddress(data.address || "");

        setInitialData({
          clinicId: String(data.category || ""),
          userName: data.name || "",
          address: data.address || "",
        });
      } catch (error) {
        console.error("خطا در دریافت اطلاعات کاربر:", error);
      }
    };

    fetchUserData();
  }, [router]);

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("loginToken");
      if (!token) {
        alert("توکن یافت نشد. لطفاً دوباره وارد شوید.");
        router.push("/");
        return;
      }

      const payload = {
        name: userName,
        category: Number(clinicId),
        address: address || null,
      };

      const response = await axios.put(
        "https://api.braintest.ir/v1/auth",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
                    timeout:100000
        }
      );

      if (response.status === 200 || response.status === 201) {
        setInitialData({ clinicId, userName, address });
        setEditing(false);
        alert("تغییرات با موفقیت ذخیره شد.");
      } else {
        alert("خطا در ذخیره اطلاعات، لطفاً دوباره تلاش کنید.");
      }
    } catch (error) {
      console.error("خطا در ذخیره اطلاعات:", error.response?.data || error.message);
      alert(error.response?.data?.detail || "خطا در ذخیره اطلاعات");
    }
  };

  const handleCancel = () => {
    setClinicId(initialData.clinicId);
    setUserName(initialData.userName);
    setAddress(initialData.address);
    setEditing(false);
  };

  return (
    <div className="container my-5" dir="rtl" style={{ maxWidth: "500px" }}>
      <Card className="shadow-lg rounded-4 mx-auto">
        <Card.Body>
          <h4 className="text-center mb-4 fw-bold">ویرایش اطلاعات کاربری</h4>

          <Form>
            <Form.Group className="mb-3">
              <Form.Label>نوع کاربری</Form.Label>
              <Form.Select
                value={clinicId}
                onChange={(e) => setClinicId(e.target.value)}
                disabled={!editing}
              >
                <option value="">انتخاب کنید</option>
                {clinics.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>نام</Form.Label>
              <Form.Control
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                disabled={!editing}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>آدرس</Form.Label>
              <Form.Control
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={!editing}
              />
            </Form.Group>

            {editing ? (
              <>
                <Button variant="success" onClick={handleSave}>
                  ذخیره <CheckLg />
                </Button>
                <Button variant="secondary" onClick={handleCancel} className="ms-2">
                  لغو <XLg />
                </Button>
              </>
            ) : (
              <Button onClick={() => setEditing(true)}>
                ویرایش <Pencil />
              </Button>
            )}
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default UserSettings;
