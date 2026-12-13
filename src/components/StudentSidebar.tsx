"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface StudentSidebarProps {
  activeTab: "home" | "registrations" | "history" | "profile";
  onTabChange: (tab: "home" | "registrations" | "history" | "profile") => void;
  studentName: string;
}

export default function StudentSidebar({
  activeTab,
  onTabChange,
  studentName,
}: StudentSidebarProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);

  const signOut = () => {
    const confirmed = window.confirm("Are you sure you want to sign out?");
    if (!confirmed) return;
    document.cookie = "cc_email=; path=/; max-age=0; samesite=lax";
    document.cookie = "cc_role=; path=/; max-age=0; samesite=lax";
    router.push("/sign-in");
  };

  const navItems = [
    {
      id: "home",
      label: "Home",
      icon: "🏠",
      description: "Browse Events",
    },
    {
      id: "registrations",
      label: "My Registrations",
      icon: "📋",
      description: "Enrolled Events",
    },
    {
      id: "history",
      label: "History",
      icon: "🏆",
      description: "Certificates",
    },
    {
      id: "profile",
      label: "Profile",
      icon: "👤",
      description: "My Details",
    },
  ];

  return (
    <>
      {/* Sidebar Toggle for Mobile */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-micro border border-border-subtle bg-cyber-surface lg:hidden"
        aria-label="Toggle sidebar"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-30 h-screen w-64 border-r border-border-subtle bg-cyber-surface/80 backdrop-blur-glass transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="border-b border-border-subtle p-6">
            <p className="font-tech text-xs uppercase tracking-widest text-neon-cyan">Student</p>
            <h2 className="mt-2 font-heading text-lg tracking-wide text-text-primary">
              {studentName}
            </h2>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 space-y-2 p-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id as "home" | "registrations" | "history" | "profile");
                  setIsOpen(false);
                }}
                className={`w-full rounded-sm px-4 py-3 text-left transition-all duration-200 ${
                  activeTab === item.id
                    ? "border-l-2 border-neon-cyan bg-neon-cyan/10 text-text-primary"
                    : "border-l-2 border-transparent text-text-muted hover:border-neon-cyan hover:bg-cyber-surface"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{item.icon}</span>
                  <div>
                    <p className="font-heading text-sm font-semibold">{item.label}</p>
                    <p className="font-body text-xs text-text-muted">{item.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </nav>

          {/* Sign Out Button */}
          <div className="border-t border-border-subtle p-4">
            <button
              onClick={signOut}
              className="btn-tertiary w-full"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
