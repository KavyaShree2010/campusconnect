"use client";

import { useState, useEffect } from "react";
import { AnnouncementItem } from "@/lib/dashboard-data";

interface AnnouncementBannerProps {
  announcements: AnnouncementItem[];
}

export function AnnouncementBanner({ announcements }: AnnouncementBannerProps) {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [active, setActive] = useState<AnnouncementItem | null>(null);

  useEffect(() => {
    const now = new Date();
    const activeAnnouncements = announcements.filter((ann) => {
      const start = new Date(ann.startDate);
      const end = new Date(ann.endDate);
      return now >= start && now <= end && !dismissed.includes(ann.id);
    });

    if (activeAnnouncements.length > 0) {
      setActive(activeAnnouncements[0]);
    } else {
      setActive(null);
    }
  }, [announcements, dismissed]);

  if (!active) return null;

  const typeColors: Record<string, string> = {
    exam: "border-red-500 bg-red-500/10 text-red-200",
    holiday: "border-green-500 bg-green-500/10 text-green-200",
    general: "border-neon-cyan bg-neon-cyan/10 text-neon-cyan",
  };

  const colorClass = typeColors[active.type] || typeColors.general;

  return (
    <div className={`border-l-4 ${colorClass} rounded-micro p-4 mb-6 flex items-start justify-between gap-4`}>
      <div className="flex-1">
        <p className="font-heading text-sm uppercase tracking-wider">{active.title}</p>
        <p className="mt-1 font-body text-sm">{active.message}</p>
        <p className="mt-2 font-tech text-xs opacity-75">Type: {active.type}</p>
      </div>
      <button
        onClick={() => setDismissed((prev) => [...prev, active.id])}
        className="flex-shrink-0 font-tech text-xs uppercase tracking-wider hover:opacity-70 transition-opacity"
        aria-label="Dismiss announcement"
      >
        ✕
      </button>
    </div>
  );
}
