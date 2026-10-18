// Navbar control to switch light/dark theme.
import React from "react";
import { useTheme } from "../state/themeContext.jsx";

export default function DarkModeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button className="btn" onClick={toggle} type="button" aria-label="Toggle dark mode">
      {theme === "dark" ? "Dark" : "Light"}
    </button>
  );
}

