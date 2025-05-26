import React, { useState, useEffect } from "react";
import Courses from "../pages/Courses";
import CognitiveMap from "../pages/CognitiveMap";
import Key from "../pages/Key";
import VIP from "../pages/Vip";

const Shop = () => {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("activeTab") || "آزمون های روانشناختی";
  });

  const tabs = [
    "اشتراک VIP",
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
      case "اشتراک VIP":
        return <VIP />;
      default:
        return null;
    }
  };

  return (
    <div className="container my-4">
      {/* تب‌ها */}
      <div className="d-flex flex-wrap shop-color justify-content-center gap-2">
        {tabs.map((tab) => (
          <div
            key={tab}
            className={`tab-item px-3 py-2 text-nowrap rounded ${
              activeTab === tab ? "active-tab" : ""
            }`}
            onClick={() => setActiveTab(tab)}
            role="button"
            style={{ minWidth: "140px", textAlign: "center" }}
          >
            {tab}
          </div>
        ))}
      </div>

      <hr className="mb-4 mt-3" style={{ border: "1px solid #333" }} />

      {/* محتوای تب فعال */}
      <div className="w-100">{renderTabContent()}</div>
    </div>
  );
};

export default Shop;
