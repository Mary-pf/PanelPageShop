"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BsExclamationTriangle } from "react-icons/bs";

const ConfirmModal = ({ show, onHide, onConfirm, title, message }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="modal-content"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="icon-box">
              <BsExclamationTriangle size={36} className="text-warning" />
            </div>
            <h5 className="modal-title">
              {title || "آیا مطمئنی می‌خوای خارج بشی؟"}
            </h5>
            <p className="modal-text">{message || "با خروج از حساب، باید دوباره وارد بشی."}</p>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={onHide}>
                منصرف شدم
              </button>
              <button className="confirm-btn" onClick={onConfirm}>
                خروج
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
