import React from "react";
import Chart from "react-apexcharts";
import { motion } from "framer-motion";

const pieLabels = ["تست‌ها", "مراجعین", "اشتراک‌ها", "جلسات"];
const pieSeries = [44, 55, 13, 43];

const DonutChartWithLabels = ({ darkMode }) => {
  const colors = darkMode
    ? ["#3b82f6", "#60a5fa", "#93c5fd", "#bfdbfe"]
    : ["#52796f", "#84a98c", "#cad2c5", "#a3b18a"];

  const options = {
    labels: pieLabels,
    chart: {
      type: "donut",
      background: "transparent",
    },
    colors: colors,
    plotOptions: {
      pie: {
        donut: {
          size: "56%",
          labels: {
            show: true,
            name: {
              show: true,
              offsetY: -10,
              fontSize: "16px",
              color: darkMode ? "#cbd5e1" : "#334155",
            },
            total: {
              show: true,
              label: "مجموع",
              fontSize: "17px",
              fontWeight: 600,
              color: darkMode ? "#e2e8f0" : "#334155",
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: "14px",
        fontWeight: "bold",
        colors: ["#fff"],
      },
      dropShadow: {
        enabled: true,
        top: 2,
        left: 2,
        blur: 4,
        opacity: 0.8,
      },
    },
    stroke: {
      show: true,
      width: 5,
      colors: [darkMode ? "#1e293b" : "#f0f4ef"],
    },
    tooltip: {
      fillSeriesColor: false,
      style: {
        fontSize: "14px",
        fontWeight: "500",
      },
      theme: darkMode ? "dark" : "light",
    },
    legend: {
      show: false,
    },
  };

  return (
    <motion.div
      className="pie"
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      style={{
        maxWidth: 390,
        // margin: "0 auto",
        color: darkMode ? "#e0e6f0" : "#222",
        padding: "1.5rem",
        borderRadius: "1.5rem",
        background: darkMode
          ? "linear-gradient(145deg, #0f172a, #1f2937)"
          : "linear-gradient(145deg, #ffffff, #e5e7eb)",
        boxShadow: darkMode
          ? "10px 10px 20px #0d1117, -10px -10px 20px #2c3848"
          : "10px 10px 20px #d1d5db, -10px -10px 20px #ffffff",
      }}
    >
      <Chart options={options} series={pieSeries} type="donut" height={300} />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{
          marginTop: 28,
          display: "grid",
          gridTemplateRows: "repeat(4, 1fr)",
          gap: 18,
          justifyItems: "center",
          height: 200,
        }}
      >
        {pieLabels.map((label, i) => (
          <motion.div
            key={label}
            whileHover={{ scale: 1.05 }}
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              backgroundColor: darkMode ? "#1e293b" : "#f1f5f9",
              padding: "8px 14px",
              borderRadius: "14px",
              boxShadow: darkMode
                ? "0 4px 12px rgba(255,255,255,0.08)"
                : "0 4px 12px rgba(0,0,0,0.1)",
              transition: "all 0.3s ease",
            }}
          >
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                backgroundColor: colors[i],
                display: "inline-block",
              }}
            />
            <span
              style={{
                fontWeight: "700",
                fontSize: 15,
                color: darkMode ? "#e2e8f0" : "#222",
              }}
            >
              {pieSeries[i]}
            </span>
            <span
              style={{
                fontSize: 14,
                color: darkMode ? "#cbd5e1" : "#475569",
              }}
            >
              {label}
            </span>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default DonutChartWithLabels;
