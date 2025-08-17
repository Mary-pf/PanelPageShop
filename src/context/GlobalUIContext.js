"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { Toast, Spinner } from "react-bootstrap";

// Context
const GlobalUIContext = createContext();

// Hook برای استفاده راحت
export const useGlobalUI = () => useContext(GlobalUIContext);

// Provider
export const GlobalUIProvider = ({ children }) => {
  const [loading, setLoading] = useState({ active: false, text: "" });
  const [toast, setToast] = useState({ show: false, message: "", type: "info" });

  // مدیریت لودینگ
  const showLoader = useCallback((text = "در حال انجام عملیات...") => {
    setLoading({ active: true, text });
  }, []);

  const hideLoader = useCallback(() => {
    setLoading({ active: false, text: "" });
  }, []);

  // مدیریت Toast
  const showToast = useCallback((message, type = "info", duration = 3000) => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type }), duration);
  }, []);

  return (
    <GlobalUIContext.Provider value={{ showLoader, hideLoader, showToast }}>
      {children}

      {/* لودینگ مرکزی */}
      {loading.active && (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2000,
      backdropFilter: "blur(4px)", // تار شدن بک‌گراند
      transition: "opacity 0.3s ease",
    }}
  >
    <div
      style={{
        padding: "2rem",
        backgroundColor: "#fff",
        borderRadius: "1rem",
        boxShadow: "0 8px 25px rgba(0,0,0,0.2)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        minWidth: "250px",
        textAlign: "center",
        animation: "fadeIn 0.3s ease",
      }}
    >
      <Spinner animation="grow" variant="success" role="status" />
      <p style={{ marginTop: "1rem", fontWeight: "600", color: "#333", fontSize: "1rem" }}>
    در حال بارگذاری...
      </p>
    </div>
  </div>
)}

      <div
        style={{
          position: "fixed",
          top: 20,
          right: 20,
          zIndex: 3000,
        }}
      >
        <Toast show={toast.show} bg={toast.type} autohide delay={3000}>
          <Toast.Body className="text-white">{toast.message}</Toast.Body>
        </Toast>
      </div>
    </GlobalUIContext.Provider>
  );
};
