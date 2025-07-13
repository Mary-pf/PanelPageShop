import React from "react";
import Chart from "react-apexcharts";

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
    legend: {
      show: false,
    },
    dataLabels: {
      enabled: true,
      style: {
        colors: ["#fff"],
        fontSize: "14px",
        fontWeight: "bold",
      },
      dropShadow: {
        enabled: true,
        top: 1,
        left: 1,
        blur: 1,
        opacity: 0.8,
      },
    },
    stroke: {
      show: true,
      width: 6,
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
  };

  return (
    <div style={{ maxWidth: 360, margin: "0 auto", color: darkMode ? "#e0e6f0" : "#222" }}>
      <Chart options={options} series={pieSeries} type="donut" height={300} />

      <div
  style={{
    marginTop: 24,
    display: "grid",
    gridTemplateRows: "repeat(4, 1fr)",
    gap: 16,
    justifyItems: "center",

  }}
>
  {pieLabels.map((label, i) => (
    <div
      key={label}
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        minWidth: 70,
        gap: 4,
      }}
    >
      <span
        style={{
          width: 16,
          height: 16,
          borderRadius: "50%",
          backgroundColor: colors[i],
          display: "inline-block",
          marginBottom: 6,
        }}
      />
      <span style={{ fontWeight: "700", fontSize: 16, textAlign: "center" }}>
        {pieSeries[i]}
      </span>
      <span
        style={{
          fontSize: 14,
          color: darkMode ? "#a0aec0" : "#52796f",
          textAlign: "center",
        }}
      >
        {label}
      </span>
    </div>
  ))}
</div>

    </div>
  );
};

export default DonutChartWithLabels;
