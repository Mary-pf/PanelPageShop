import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NameAgeGenderToggle = ({ profile }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef();

  // بستن باکس وقتی خارج از آن کلیک شد
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ position: "relative", display: "inline-block" }}
    >
      <p
        className="card-text small mb-1 text-dark bg-light px-2 rounded-3"
        style={{ cursor: "pointer", fontSize: "12px" }}
        onClick={() => setOpen(!open)}
      >
        اطلاعات آزمون دهنده
      </p>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            style={{
              position: "absolute",
              top: "120%",
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: "#1f2937",
              color: "#f9fafb",
              zIndex: 100,
              width: "240px",
              borderRadius: "12px",
              padding: "16px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
              textAlign: "left",
            }}
          >
            <p style={{ margin: "4px 0", textAlign: "center" }}>
              <strong>نام:</strong> {profile.name}
            </p>
            <p style={{ margin: "4px 0", textAlign: "center" }}>
              <strong>سن:</strong> {profile.age || "-"}
            </p>
            <p style={{ margin: "4px 0", textAlign: "center" }}>
              <strong>جنسیت:</strong> {profile.is_male ? "مرد" : "زن"}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NameAgeGenderToggle;
