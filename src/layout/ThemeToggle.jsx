import React from "react";
import { PiSunLight, PiMoonStarsFill } from "react-icons/pi";

const ThemeToggle = ({ darkMode, toggleTheme }) => (
  <div
    className="theme-toggle"
    style={{ cursor: "pointer" }}
    onClick={toggleTheme}
  >
    {darkMode ? <PiSunLight size={20} /> : <PiMoonStarsFill size={20} />}
  </div>
);

export default ThemeToggle;
