/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Sun, Moon, Menu, X } from "lucide-react";

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export function Header({ currentView, onNavigate }: HeaderProps) {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved === "dark" || saved === "light") return saved;
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "dark" || attr === "light") return attr;
    }
    return "light";
  });
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <header className="sticky top-0 z-50 bg-[var(--bg)]/90 backdrop-blur-xl border-b border-[var(--border)] px-4 py-3.5 transition-all duration-300">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Name Title Logo */}
        <button
          onClick={() => onNavigate("home")}
          className="flex flex-col items-start cursor-pointer hover:opacity-85 active:scale-95 transition"
        >
          <span className="font-display font-semibold text-sm tracking-widest text-[var(--text)] select-none">
            ALVIA NORONHA
          </span>
        </button>

        {/* Sliding Navigation Options */}
        <div className="flex items-center gap-2">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--accent-ink)] hover:bg-[var(--hover-bg)] transition"
            aria-label="Toggle Navigation Menu"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Navigation Options */}
          <nav
            className={`${
              isMenuOpen
                ? "absolute top-full left-0 w-full flex flex-col items-center gap-2 bg-[var(--bg-section)] border-b border-[var(--border)] p-4 md:hidden shadow-md"
                : "hidden md:flex items-center gap-1.5 md:gap-2 bg-[var(--bg-section)] p-1 rounded-full border border-[var(--border)] shadow-xs"
            }`}
          >
            {(["home", "projects", "work", "contact"] as const).map((view) => (
              <button
                key={view}
                onClick={() => {
                  onNavigate(view);
                  setIsMenuOpen(false);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[11px] md:text-xs font-medium tracking-tight uppercase transition duration-300 cursor-pointer ${
                  currentView === view
                    ? "bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--accent-ink)] hover:bg-[var(--hover-bg)]"
                }`}
              >
                {view === "work" ? "Experience" : view}
              </button>
            ))}
          </nav>
        </div>

        {/* Theme Sliding Switch Slider */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle Theme Mode"
          title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          className="relative flex items-center justify-between w-14 h-7 p-1 rounded-full bg-[var(--bg-section)] border border-[var(--border)] hover:border-[var(--accent-secondary)] transition-all cursor-pointer overflow-hidden group shadow-xs shrink-0"
        >
          <div
            className={`absolute top-0.5 bottom-0.5 w-6 rounded-full bg-[var(--accent)] flex items-center justify-center transition-all duration-300 shadow-sm ${
              theme === "light" ? "left-1 translate-x-0" : "left-full -translate-x-7"
            }`}
          >
            {theme === "light" ? (
              <Sun className="w-3.5 h-3.5 text-[var(--accent-fg)]" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--accent-fg)]" />
            )}
          </div>
          <span className="w-full flex justify-between px-2 text-[var(--text-secondary)] pointer-events-none text-[10px]">
            <Sun className="w-3 h-3 group-hover:text-[var(--accent-ink)] transition-colors" />
            <Moon className="w-3 h-3 group-hover:text-[var(--accent-ink)] transition-colors" />
          </span>
        </button>
      </div>
    </header>
  );
}
