/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { HomeGrid } from "./components/HomeGrid";
import { ProjectsPage } from "./components/ProjectsPage";
import { WorkPage } from "./components/WorkPage";
import { ContactPage } from "./components/ContactPage";
import { LightThemeBackdrop } from "./components/LightThemeBackdrop";
import { FloatingChatbot } from "./components/FloatingChatbot";
import { PROFILE } from "./data";

interface StarItem {
  id: number;
  top: string;
  left: string;
  size: string;
  delay: string;
  duration: string;
}

export default function App() {
  const [currentView, setCurrentView] = useState<string>("home");
  const [stars, setStars] = useState<StarItem[]>([]);

  useEffect(() => {
    const starList: StarItem[] = [];
    for (let i = 0; i < 24; i++) {
      starList.push({
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: `${Math.random() * 2 + 1}px`,
        delay: `${Math.random() * 5}s`,
        duration: `${Math.random() * 4 + 3}s`,
      });
    }
    setStars(starList);
  }, []);

  const handleNavigate = (view: string) => {
    if (view === "home" && currentView === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setCurrentView(view);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentView]);

  return (
    <div className="min-h-screen flex flex-col relative selection:bg-[var(--hover-bg)] selection:text-[var(--accent-ink)] transition-colors duration-350">
      {/* Subtle Star Backdrop layer in Dark Mode */}
      <div className="stars-container pointer-events-none opacity-0 dark:opacity-100 transition-opacity duration-500">
        {stars.map((star) => (
          <div
            key={star.id}
            className="star"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      <LightThemeBackdrop />

      {/* Main sticky header banner */}
      <Header currentView={currentView} onNavigate={handleNavigate} />

      {/* Main router screen viewer container */}
      <div className="flex-1 pb-14 wipe-reveal" key={currentView}>
        {currentView === "home" && <HomeGrid onNavigate={setCurrentView} />}
        {currentView === "projects" && <ProjectsPage />}
        {currentView === "work" && <WorkPage />}
        {currentView === "contact" && <ContactPage />}
      </div>

      {/* Bottom Footer Credits */}
      <footer className="py-6 px-4 border-t border-[var(--border)] bg-[var(--bg-section)]/90 backdrop-blur-sm relative z-20">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-widest text-center sm:text-left select-none">
          <div>© 2026 ALVIA NORONHA • SHIVAMOGGA, KARNATAKA, INDIA</div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono font-medium text-[var(--text-secondary)] tracking-widest">
            <a
              href={`mailto:${PROFILE.email}`}
              className="hover:text-[var(--accent-ink)] transition lowercase"
            >
              {PROFILE.email}
            </a>
            <span className="text-[var(--border)]">/</span>
            <a
              href={PROFILE.phoneHref}
              className="hover:text-[var(--accent-ink)] transition"
            >
              {PROFILE.phone}
            </a>
            <span className="text-[var(--border)]">/</span>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--accent-ink)] transition uppercase"
            >
              LinkedIn
            </a>
            <span className="text-[var(--border)]">/</span>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--accent-ink)] transition uppercase"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      <FloatingChatbot />
    </div>
  );
}
