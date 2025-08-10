"use client";

import React, { useState, useEffect } from "react";
import Courses from "@/components/Courses";
import CognitiveMap from "@/components/CognitiveMap";
import Key from "@/layout/key/Key";
import VIP from "@/layout/vip/Vip";
import { useLoading } from "@/context/LoadingContext";

const Shop = () => {
  const tabs = [
    "VIPاشتراک",
    "خرید کلید",
    "نقشه‌های شناخت",
    "آزمون های روانشناختی",
  ];
  
  // مقدار اولیه ثابت برای جلوگیری از ارور در SSR
  const [activeTab, setActiveTab] = useState("آزمون های روانشناختی");
  const { hideLoader } = useLoading();
  
 

  // پس از لود شدن کامپوننت در کلاینت، مقدار فعال ذخیره شده را بارگذاری کن
  useEffect(() => {
    const storedTab = localStorage.getItem("activeTab");
    if (storedTab && tabs.includes(storedTab)) {
      setActiveTab(storedTab);
    }
  }, []);

  // هر بار که activeTab تغییر کرد، در localStorage ذخیره شود
  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);
  }, [activeTab]);


   useEffect(() => {
    hideLoader();
  }, []);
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
    

      <div className="mb-4" dir="ltr">
        <div
          className="d-flex flex-wrap shop-color justify-content-center gap-2 sticky-top-tabs"
          style={{
            // position: "sticky",
            // background: "#fef8f6",
            top: 0,
            // zIndex: 1000,
            // backgroundColor: "white",
            padding: "2px 0 6px 0",
            borderBottom: "1px solid #ccc",
          }}
        >
          {tabs.map((tab, index) => {
  const isActive = activeTab === tab;
  const colorClass = isActive
    ? `active-tab-${index}` // کلاس داینامیک بر اساس index یا tab
    : "";

  return (
    <div
      key={tab}
      className={`tab-item px-3 py-2 text-nowrap rounded ${colorClass}`}
      onClick={() => setActiveTab(tab)}
      role="button"
      style={{ minWidth: "240px", textAlign: "center" }}
    >
      {tab}
    </div>
  );
})}

        </div>

        <div style={{ marginTop: "20px" }} />

        <div className="w-100">{renderTabContent()}</div>
      </div>
  );
};

export default Shop;
