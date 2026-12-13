"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { StudentProfile } from "@/lib/dashboard-data";

const STUDENT_VIEW_MODE_KEY = "cc_student_event_view";

interface StudentNavbarProps {
  profile: StudentProfile;
  onProfileUpdate?: (profile: StudentProfile) => void;
}

export function StudentNavbar({ profile, onProfileUpdate }: StudentNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editProfile, setEditProfile] = useState<StudentProfile>(profile);
  const [viewMode, setViewMode] = useState<"all" | "saved">("all");
  const savedViewActive = pathname === "/dashboard/student" && viewMode === "saved";

  useEffect(() => {
    const readViewMode = () => {
      const stored = localStorage.getItem(STUDENT_VIEW_MODE_KEY);
      setViewMode(stored === "saved" ? "saved" : "all");
    };

    readViewMode();
    window.addEventListener("cc-student-view-mode-changed", readViewMode);
    return () => window.removeEventListener("cc-student-view-mode-changed", readViewMode);
  }, []);

  useEffect(() => {
    setEditProfile(profile);
  }, [profile]);

  const setStudentViewMode = (mode: "all" | "saved") => {
    localStorage.setItem(STUDENT_VIEW_MODE_KEY, mode);
    window.dispatchEvent(new Event("cc-student-view-mode-changed"));
  };

  const navItemClass = (active: boolean) =>
    [
      "rounded-micro px-4 py-2 font-tech text-xs uppercase tracking-widest transition-all",
      active
        ? "border border-neon-cyan bg-neon-cyan/10 text-neon-cyan"
        : "border border-transparent text-text-muted hover:border-neon-cyan/50 hover:text-neon-cyan",
    ].join(" ");

  const handleSaveProfile = () => {
    onProfileUpdate?.(editProfile);
    setShowProfileModal(false);
  };

  return (
    <>
      <nav className="sticky top-0 z-40 border-b border-neon-cyan/20 bg-cyber-bg/95 backdrop-blur-lg">
        <div className="mx-auto w-full max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-[auto_1fr] items-center gap-4 md:gap-10">
            <button
              onClick={() => router.push("/dashboard/student")}
              className="flex items-center min-w-[180px]"
              aria-label="Go to student dashboard home"
            >
              <span className="font-heading text-sm uppercase tracking-[0.14em] text-text-primary sm:text-base">
                CampusConnect
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-start gap-2 sm:gap-3">
              <button
                onClick={() => {
                  setStudentViewMode("all");
                  router.push("/dashboard/student");
                }}
                className={navItemClass(pathname === "/dashboard/student" && !savedViewActive)}
              >
                Home
              </button>
              <button
                onClick={() => {
                  setStudentViewMode("saved");
                  router.push("/dashboard/student");
                }}
                className={navItemClass(savedViewActive)}
              >
                Saved Events
              </button>
              <button
                onClick={() => router.push("/dashboard/student/history")}
                className={navItemClass(pathname === "/dashboard/student/history")}
              >
                History
              </button>
              <button
                onClick={() => setShowProfileModal(true)}
                className={navItemClass(showProfileModal)}
              >
                Profile
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="rounded-micro border border-border-subtle bg-cyber-surface/60 p-8 backdrop-blur-glass w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="mb-6 font-heading text-2xl tracking-wide text-text-primary">Edit Profile</h2>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block font-tech text-xs uppercase tracking-widest text-text-muted mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editProfile.name}
                  onChange={(e) => setEditProfile({ ...editProfile, name: e.target.value })}
                  className="w-full rounded-micro border border-border-subtle bg-cyber-bg px-3 py-2 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block font-tech text-xs uppercase tracking-widest text-text-muted mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={editProfile.email}
                  onChange={(e) => setEditProfile({ ...editProfile, email: e.target.value })}
                  className="w-full rounded-micro border border-border-subtle bg-cyber-bg px-3 py-2 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
                />
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block font-tech text-xs uppercase tracking-widest text-text-muted mb-2">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={editProfile.mobileNumber}
                  onChange={(e) => setEditProfile({ ...editProfile, mobileNumber: e.target.value })}
                  className="w-full rounded-micro border border-border-subtle bg-cyber-bg px-3 py-2 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
                />
              </div>

              {/* Roll Number */}
              <div>
                <label className="block font-tech text-xs uppercase tracking-widest text-text-muted mb-2">
                  Roll Number
                </label>
                <input
                  type="text"
                  value={editProfile.rollNumber}
                  onChange={(e) => setEditProfile({ ...editProfile, rollNumber: e.target.value })}
                  className="w-full rounded-micro border border-border-subtle bg-cyber-bg px-3 py-2 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
                />
              </div>

              {/* Branch */}
              <div>
                <label className="block font-tech text-xs uppercase tracking-widest text-text-muted mb-2">
                  Branch
                </label>
                <input
                  type="text"
                  value={editProfile.branch}
                  onChange={(e) => setEditProfile({ ...editProfile, branch: e.target.value })}
                  className="w-full rounded-micro border border-border-subtle bg-cyber-bg px-3 py-2 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
                />
              </div>

              {/* Year */}
              <div>
                <label className="block font-tech text-xs uppercase tracking-widest text-text-muted mb-2">
                  Year
                </label>
                <select
                  value={editProfile.year}
                  onChange={(e) => setEditProfile({ ...editProfile, year: e.target.value as StudentProfile["year"] })}
                  className="w-full rounded-micro border border-border-subtle bg-cyber-bg px-3 py-2 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
                >
                  <option value="1st">1st Year</option>
                  <option value="2nd">2nd Year</option>
                  <option value="3rd">3rd Year</option>
                  <option value="4th">4th Year</option>
                </select>
              </div>

              {/* Institution */}
              <div>
                <label className="block font-tech text-xs uppercase tracking-widest text-text-muted mb-2">
                  Institution
                </label>
                <select
                  value={editProfile.institution}
                  onChange={(e) =>
                    setEditProfile({
                      ...editProfile,
                      institution: e.target.value as StudentProfile["institution"],
                    })
                  }
                  className="w-full rounded-micro border border-border-subtle bg-cyber-bg px-3 py-2 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
                >
                  <option value="E&T">E&T</option>
                  <option value="S&H">S&H</option>
                  <option value="Dental">Dental</option>
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setShowProfileModal(false)}
                className="flex-1 rounded-micro border border-border-subtle px-4 py-3 font-tech text-xs uppercase tracking-wider text-text-muted transition-all hover:border-neon-cyan hover:text-neon-cyan"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                className="flex-1 btn-primary"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
