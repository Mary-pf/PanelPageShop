import React, { useState, useEffect } from "react";
import Courses from "../pages/Courses";
import CognitiveMap from "../pages/CognitiveMap";
import Key from "../layout/key/Key";
import VIP from "../layout/vip/Vip";

const Shop = () => {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("activeTab") || "آزمون های روانشناختی";
  });

  const tabs = [
    "VIPاشتراک",
    "خرید کلید",
    "نقشه‌های شناخت",
    "آزمون های روانشناختی",
  ];

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);
  }, [activeTab]);

  const renderTabContent = () => {
    switch (activeTab) {
      case "آزمون های روانشناختی":
        return <Courses />;
      case "نقشه‌های شناخت":
        return <CognitiveMap />;
      case "خرید کلید":
        return <Key />;
      case "VIPاشتراک":
        return <VIP />;
      default:
        return null;
    }
  };

  return (
    <div className="container my-4">
      {/* تب‌ها با حالت sticky */}
      <div
        className="d-flex flex-wrap shop-color justify-content-center gap-2 sticky-top-tabs"
        style={{
          position: "sticky",
          background: "#fef8f6",
          top: 0,
          zIndex: 1000,
          backgroundColor: "white",
          padding: "10px 0",
          borderBottom: "1px solid #ccc",
        }}
      >
        {tabs.map((tab) => (
          <div
            key={tab}
            className={`tab-item px-3 py-2 text-nowrap rounded ${
              activeTab === tab ? "active-tab" : ""
            }`}
            onClick={() => setActiveTab(tab)}
            role="button"
            style={{ minWidth: "240px", textAlign: "center" }}
          >
            {tab}
          </div>
        ))}
      </div>

      {/* فاصله بین تب و محتوای صفحه */}
      <div style={{ marginTop: "20px" }} />

      {/* محتوای تب فعال */}
      <div className="w-100">{renderTabContent()}</div>
    </div>
  );
};

export default Shop;
