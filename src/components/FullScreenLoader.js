"use client";

import React from "react";
import { motion } from "framer-motion";
import "./FullScreenLoader.css";

const FullScreenLoader = ({ logo = "/images/logo (2).png", text = "در حال بارگذاری..." }) => {
  return (
    <div className="fullscreen-loader">
      <motion.div
        className="logo-container"
        animate={{ rotate: 360, scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
      >
        <img src={logo} alt="Loading..." className="logo-spin"  loading="lazy"/>
      </motion.div>
      <motion.p
        className="loading-text"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        {text}
      </motion.p>
    </div>
  );
};

export default FullScreenLoader;
