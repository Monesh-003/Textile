"use client";

import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("spmg-theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setDark(true);
    }
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("spmg-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("spmg-theme", "light");
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to Day Mode" : "Switch to Night Mode"}
      title={dark ? "Day Mode" : "Night Mode"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(15,23,42,0.1)] bg-white text-slate-700 transition hover:bg-[#F3EFE8] active:scale-[0.96] dark:border-white/15 dark:bg-[#1B2B22] dark:text-amber-300 dark:hover:bg-[#24382D]"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
