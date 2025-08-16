"use client";

import React, { useEffect, useState } from "react";
import { Form, Card, Button } from "react-bootstrap";
import { PencilSquare, CheckCircle, XCircle } from "react-bootstrap-icons";
import axios from "axios";
import { useRouter } from "next/navigation";

import { useLoading } from "@/context/LoadingContext";
import { AiFillHome } from "react-icons/ai";

const UserSettings = () => {
  const router = useRouter();
  const [clinicId, setClinicId] = useState("");
  const [userName, setUserName] = useState("");
  const [address, setAddress] = useState("");
  const [clinics, setClinics] = useState([]);
  const [editing, setEditing] = useState(false);
  const [initialData, setInitialData] = useState({});

  const { hideLoader } = useLoading();

  useEffect(() => {
    hideLoader();
  }, []);

  useEffect(() => {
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
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("loginToken");
        if (!token) {
          router.push("/");
          return;
        }

        const res = await axios.get("https://api.braintest.ir/v1/auth", {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 100000,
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
          headers: { Authorization: `Bearer ${token}` },
          timeout: 100000,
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
    <div
  className="d-flex justify-content-center align-items-center min-vh-100 bg-light"
  dir="rtl"
  style={{
    backgroundImage: "url('/images/Aesthetic wallpaper for phone.jpeg')",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "cover",
    backgroundAttachment: "fixed",
    minHeight: "100vh",
    width: "100%",
  }}
>

      <button
        onClick={() => router.push("/")}
        className="position-fixed d-flex justify-content-center align-items-center"
        style={{
          top: "50px",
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
      <Card
        className="shadow-lg border-0 rounded-5 p-4"
        style={{
          width: "100%",
          maxWidth: "550px",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(12px)",
          border: "1px solid #eaeaea",
        }}
      >
        <Card.Body>
          <h4 className="text-center mb-4 fw-bold text-success">ویرایش اطلاعات کاربری</h4>

          <Form>
            <div className="d-flex flex-column gap-3">
              <Form.Group>
                <Form.Label className="fw-semibold">نوع کاربری</Form.Label>
                <Form.Select
                  value={clinicId}
                  onChange={(e) => setClinicId(e.target.value)}
                  disabled={!editing}
                  className="shadow-sm w-100"
                >
                  <option value="">انتخاب کنید</option>
                  {clinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group>
                <Form.Label className="fw-semibold">نام</Form.Label>
                <Form.Control
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  disabled={!editing}
                  className="shadow-sm w-100"
                />
              </Form.Group>

              <Form.Group>
                <Form.Label className="fw-semibold">آدرس محل کار</Form.Label>
                <Form.Control
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={!editing}
                  className="shadow-sm w-100"
                />
              </Form.Group>
            </div>

            <div className="mt-4">
              {editing ? (
                <div className="d-flex justify-content-between">
                  <Button
                    variant="success"
                    onClick={handleSave}
                    className="d-flex align-items-center gap-2 w-50 me-2"
                  >
                    <CheckCircle size={18} />
                    ذخیره اطلاعات
                  </Button>
                  <Button
                    variant="outline-secondary"
                    onClick={handleCancel}
                    className="d-flex align-items-center gap-2 w-50"
                  >
                    <XCircle size={18} />
                    لغو تغییرات
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Button
                    variant="outline-primary"
                    onClick={() => setEditing(true)}
                    className="d-flex align-items-center gap-2 px-4"
                  >
                    <PencilSquare size={18} />
                    ویرایش اطلاعات
                  </Button>
                </div>
              )}
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default UserSettings;
