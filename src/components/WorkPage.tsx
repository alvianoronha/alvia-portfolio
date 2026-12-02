/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Briefcase, Calendar, Award, MapPin } from "lucide-react";
import { WORK_ENTRIES } from "../data";

export function WorkPage() {
  const [activeTab, setActiveTab] = useState<"all" | "internship" | "leadership">("all");

  const filteredEntries = WORK_ENTRIES.filter((entry) => {
    if (activeTab === "all") return true;
    return entry.category === activeTab;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      {/* Intro Header */}
      <div className="space-y-3.5 text-center md:text-left">
        <h2 className="font-display font-bold text-2xl tracking-tight text-[var(--text)]">
          Experience &amp; Leadership
        </h2>
        <p className="text-[var(--text-secondary)] text-xs md:text-sm max-w-xl leading-relaxed">
          Alvia Noronha&apos;s full-stack development internships and student chapter leadership experience at JNNCE.
        </p>
      </div>

      {/* Experience Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border)] pb-2.5">
        {(["all", "internship", "leadership"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-medium uppercase tracking-tight cursor-pointer transition-all duration-300 ${
              activeTab === tab
                ? "bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm font-semibold"
                : "text-[var(--text-secondary)] hover:text-[var(--accent-ink)] hover:bg-[var(--hover-bg)]"
            }`}
          >
            {tab === "all"
              ? "All Experiences"
              : tab === "internship"
              ? "Internships"
              : "Leadership"}
          </button>
        ))}
      </div>

      {/* Stack of experiences cards */}
      <div className="space-y-6">
        {filteredEntries.map((entry, index) => (
          <div
            key={`${entry.company}-${entry.role}-${index}`}
            className="wentry bento-card rounded-[28px] md:rounded-[32px] p-6 md:p-8 flex flex-col gap-5 bg-[var(--bg-inner)] relative"
          >
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start">
              <div className="space-y-3 flex-1">
                {/* Badge/Category Header row */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[10px] font-mono px-3 py-1 rounded-full font-bold uppercase tracking-wider select-none bg-[var(--hover-bg)] text-[var(--accent-ink)] border border-[var(--border)]">
                    {entry.category.toUpperCase()}
                  </span>

                  <span className="text-[11px] font-mono text-[var(--text-secondary)] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                    {entry.period}
                  </span>

                  {entry.locationOrMode && (
                    <span className="text-[11px] font-mono text-[var(--text-secondary)] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                      {entry.locationOrMode}
                    </span>
                  )}
                </div>

                {/* Title & Organization Info */}
                <div className="space-y-1">
                  <span className="text-[var(--accent-ink)] text-[11px] font-bold tracking-widest font-mono uppercase block">
                    {entry.company}
                  </span>
                  <h3 className="font-sans font-bold text-lg md:text-xl tracking-tight text-[var(--text)] leading-tight">
                    {entry.role}
                  </h3>
                </div>
              </div>

              {/* Aesthetic icon matching category */}
              <div className="shrink-0 p-3 rounded-2xl bg-[var(--hover-bg)] text-[var(--accent-ink)] self-start border border-[var(--border)]">
                {entry.category === "internship" ? (
                  <Briefcase className="w-5 h-5" />
                ) : (
                  <Award className="w-5 h-5 text-[var(--accent-secondary)]" />
                )}
              </div>
            </div>

            {entry.description && (
              <p className="text-xs md:text-sm text-[var(--text)] leading-relaxed">
                {entry.description}
              </p>
            )}

            {/* Bullet details */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-secondary)] block">
                Key Responsibilities
              </span>
              <ul className="space-y-2 text-xs md:text-sm text-[var(--text-secondary)]">
                {entry.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="text-[var(--accent-ink)] font-bold shrink-0 mt-0.5">
                      •
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technologies / Skills */}
            {entry.tags && entry.tags.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-[var(--border)]">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-secondary)] block">
                  {entry.tagsLabel || "Technologies"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {entry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="key-stack-pill text-[11px] font-mono font-semibold px-2.5 py-1 rounded-lg"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
