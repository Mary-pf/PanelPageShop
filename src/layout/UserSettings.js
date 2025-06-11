"use client";

import { useState } from "react";
import { Form, Card, Button, InputGroup } from "react-bootstrap";
import { Pencil, CheckLg, XLg } from "react-bootstrap-icons";

const UserSettings = () => {
  const [username, setUsername] = useState("mary_p");
  const [editing, setEditing] = useState(false);
  const [newUsername, setNewUsername] = useState(username);

  const handleSave = () => {
    setUsername(newUsername);
    localStorage.setItem("userName", newUsername);
    setEditing(false);
  
    // Optional: نمایش toast یا ارسال به سرور
  };

  const handleCancel = () => {
    setNewUsername(username);
    setEditing(false);
  };

  return (
    <div
      className="container my-5"
      dir="rtl"
      style={{ overflow: "hidden", maxHeight: "100vh" }}
    >
      <Card
        className="shadow-lg rounded-4 mx-auto"
        style={{ maxWidth: "500px", maxHeight: "490px" }}
      >
        <Card.Body>
          <h4 className="text-center mb-4 fw-bold">اطلاعات کاربری</h4>

          {/* نام کاربری */}
          <div className="mb-4">
            <Form.Label className="mb-1">نام کاربری</Form.Label>
            {editing ? (
              <InputGroup>
                <Form.Control
                  type="text"
                  className="mx-2"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                />
                <Button
                  variant="success"
                  onClick={handleSave}
                  className="btn-rounded success ms-1"
                >
                  <CheckLg />
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleCancel}
                  className="btn-rounded secondary"
                >
                  <XLg />
                </Button>
              </InputGroup>
            ) : (
              <div className="username-container">
                <span>{username}</span>
                <Button
                  style={{
                    backgroundColor: "transparent",
                    border: "none",
                    color: "inherit",
                    marginLeft: "15px",
                    padding: 0,
                    width: "fit-content",
                  }}
                  size="sm"
                  onClick={() => setEditing(true)}
                >
                  <Pencil />
                </Button>
              </div>
            )}
          </div>

          {/* کد کاربری */}
          <div className="mb-4">
            <Form.Label>کد کاربری</Form.Label>
            <Form.Control value="USER_10293" readOnly />
          </div>

          {/* فرم تغییر رمز عبور */}
          <h5 className="label-input mt-4 mb-3">تغییر رمز عبور</h5>
          <Form>
            <Form.Group className="mb-3">
              <Form.Control type="password" placeholder="رمز فعلی" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Control type="password" placeholder="رمز جدید" />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Control type="password" placeholder="تکرار رمز جدید" />
            </Form.Group>
            <Button type="submit" className="w-100 color-bg">
              اعمال تغییرات
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default UserSettings;
