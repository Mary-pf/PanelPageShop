"use client";
import React, { useEffect, useMemo } from "react";

export default function HTMLRenderer({ htmlContent }) {
  // فقط بخش body رو جدا کن
  const htmlBody = useMemo(() => {
    if (!htmlContent) return "";
    const match = htmlContent.match(/<body[^>]*>((.|[\n\r])*)<\/body>/im);
    return match ? match[1] : htmlContent;
  }, [htmlContent]);

  useEffect(() => {
    if (!htmlBody) return;

    // پاک کردن اسکریپت‌های قبلی که با این داده اضافه شدند
    const prevScripts = document.querySelectorAll(
      "script[data-dynamic-script]",
    );
    prevScripts.forEach((s) => s.remove());

    // بارگذاری jQuery در صورت نیاز
    function loadJquery() {
      return new Promise((resolve, reject) => {
        if (window.jQuery) {
          resolve();
          return;
        }
        const script = document.createElement("script");
        script.src = "https://code.jquery.com/jquery-3.6.0.min.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("خطا در بارگذاری jQuery"));
        script.setAttribute("data-dynamic-script", "true");
        document.head.appendChild(script);
      });
    }

    async function addScripts() {
      try {
        await loadJquery();

        const container = document.getElementById("html-container");
        if (!container) return;

        const scripts = container.getElementsByTagName("script");

        // جلوگیری از اجرای دوباره اسکریپت‌های متنی تکراری
        const executedScriptContents = new Set();

        for (let i = 0; i < scripts.length; i++) {
          const oldScript = scripts[i];
          if (!oldScript.src) {
            if (executedScriptContents.has(oldScript.textContent)) continue;
            executedScriptContents.add(oldScript.textContent);
          }

          const newScript = document.createElement("script");
          if (oldScript.src) {
            newScript.src = oldScript.src;
            newScript.async = false;
          } else {
            newScript.text = oldScript.textContent;
          }
          newScript.setAttribute("data-dynamic-script", "true");
          document.body.appendChild(newScript);
        }
      } catch (error) {
        console.error(error);
      }
    }

    addScripts();
  }, [htmlBody]);

  return (
    <div
      id="html-container"
      className="container mt-4"
      dangerouslySetInnerHTML={{ __html: htmlBody }}
      style={{ direction: "rtl" }}
    />
  );
}
