import React, { useEffect } from "react";
import { PiSunLight, PiMoonStarsFill } from "react-icons/pi";

const ThemeToggle = ({ darkMode, toggleTheme }) => {
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark");
      document.body.classList.remove("light");
    } else {
      document.body.classList.remove("dark");
      document.body.classList.add("light");
    }
  }, [darkMode]);

  return (
    <div
      className="theme-toggle"
      style={{ cursor: "pointer" }}
      onClick={toggleTheme}
    >
      {darkMode ? <PiSunLight size={20} /> : <PiMoonStarsFill size={20} />}
    </div>
  );
};

export default ThemeToggle;
