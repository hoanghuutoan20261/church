"use client";

import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export type AppTheme = "dark" | "light";

const STORAGE_KEY = "church_theme";
const THEME_EVENT = "church-theme-change";

export function applyAppTheme(theme: AppTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove("dark", "light");
  root.classList.add(theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {}
  window.dispatchEvent(new CustomEvent<AppTheme>(THEME_EVENT, { detail: theme }));
}

export function getInitialTheme(): AppTheme {
  if (typeof document !== "undefined") {
    if (document.documentElement.classList.contains("dark")) return "dark";
    if (document.documentElement.classList.contains("light")) return "light";
  }
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {}
  }
  return "light";
}

interface ThemeToggleProps {
  /** Hiển thị chữ "Sáng" / "Tối" cạnh icon trên màn hình rộng */
  showLabel?: boolean;
  /** Bo tròn dạng viên thuốc (trang chủ) hoặc bo góc vuông nhẹ (trang thờ phượng/quản trị) */
  variant?: "rounded" | "pill";
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  showLabel = false,
  variant = "rounded",
  className = "",
}) => {
  const [theme, setTheme] = useState<AppTheme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTheme(getInitialTheme());
    setMounted(true);

    const handleCustom = (e: Event) => {
      const detail = (e as CustomEvent<AppTheme>).detail;
      if (detail === "light" || detail === "dark") setTheme(detail);
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
        const root = document.documentElement;
        root.classList.remove("dark", "light");
        root.classList.add(e.newValue);
        setTheme(e.newValue);
      }
    };

    window.addEventListener(THEME_EVENT, handleCustom);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(THEME_EVENT, handleCustom);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const toggle = () => {
    const next: AppTheme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyAppTheme(next);
  };

  const isLight = !mounted || theme === "light";
  const radiusClass = variant === "pill" ? "rounded-full" : "rounded-md";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng"}
      title={isLight ? "Đang dùng giao diện Sáng — bấm để chuyển sang Tối" : "Đang dùng giao diện Tối — bấm để chuyển sang Sáng"}
      className={`inline-flex items-center justify-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-medium border bg-sanctuary-850 hover:bg-sanctuary-800 text-sanctuary-200 border-sanctuary-750 hover:border-sanctuary-700 transition-colors cursor-pointer whitespace-nowrap ${radiusClass} ${className}`}
    >
      {isLight ? (
        <>
          <Moon className="w-3.5 h-3.5 text-sanctuary-300 shrink-0" />
          {showLabel && <span className="hidden lg:inline">Giao Diện Tối</span>}
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5 text-gold-400 shrink-0" />
          {showLabel && <span className="hidden lg:inline">Giao Diện Sáng</span>}
        </>
      )}
    </button>
  );
};

export default ThemeToggle;
