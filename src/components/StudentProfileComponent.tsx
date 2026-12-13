"use client";

import { useState } from "react";
import { StudentProfile } from "@/lib/dashboard-data";

interface StudentProfileComponentProps {
  initialProfile: StudentProfile;
}

export default function StudentProfileComponent({
  initialProfile,
}: StudentProfileComponentProps) {
  const [profile, setProfile] = useState<StudentProfile>(initialProfile);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl tracking-wide text-text-primary">
            My Profile
          </h2>
          <p className="mt-1 font-body text-sm text-text-muted">
            View and manage your profile information
          </p>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`rounded-sm px-6 py-3 font-heading text-sm font-semibold uppercase tracking-wider transition-all duration-200 ${
            isEditing
              ? "border-2 border-neon-cyan bg-neon-cyan text-cyber-bg hover:shadow-cyber-cyan-lg"
              : "border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-cyber-bg hover:shadow-cyber-cyan-lg"
          }`}
        >
          {isEditing ? "Cancel" : "Edit Profile"}
        </button>
      </div>

      {/* Profile Form */}
      <div className="space-y-6">
        {/* Personal Information Card */}
        <div className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-8 backdrop-blur-glass">
          <h3 className="mb-6 font-heading text-lg tracking-wide text-text-primary">
            Personal Information
          </h3>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Name */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full rounded-sm border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              ) : (
                <p className="font-body text-base text-text-primary">{profile.name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Email ID
              </label>
              <p className="font-body text-base text-text-primary">{profile.email}</p>
            </div>

            {/* Mobile */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Mobile Number
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  value={profile.mobileNumber}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      mobileNumber: e.target.value,
                    }))
                  }
                  className="w-full rounded-sm border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              ) : (
                <p className="font-body text-base text-text-primary">
                  {profile.mobileNumber}
                </p>
              )}
            </div>

            {/* Roll Number */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Roll Number
              </label>
              <p className="font-body text-base text-text-primary">{profile.rollNumber}</p>
            </div>
          </div>
        </div>

        {/* Academic Information Card */}
        <div className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-8 backdrop-blur-glass">
          <h3 className="mb-6 font-heading text-lg tracking-wide text-text-primary">
            Academic Information
          </h3>

          <div className="grid gap-6 sm:grid-cols-3">
            {/* Institution */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Institution
              </label>
              <p className="font-body text-base text-text-primary">
                {profile.institution}
              </p>
            </div>

            {/* Branch */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Branch
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={profile.branch}
                  onChange={(e) =>
                    setProfile((prev) => ({ ...prev, branch: e.target.value }))
                  }
                  className="w-full rounded-sm border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              ) : (
                <p className="font-body text-base text-text-primary">{profile.branch}</p>
              )}
            </div>

            {/* Year */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Year
              </label>
              {isEditing ? (
                <select
                  value={profile.year}
                  onChange={(e) =>
                    setProfile((prev) => ({
                      ...prev,
                      year: e.target.value as "1st" | "2nd" | "3rd" | "4th",
                    }))
                  }
                  className="w-full rounded-sm border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                >
                  <option value="1st">1st Year</option>
                  <option value="2nd">2nd Year</option>
                  <option value="3rd">3rd Year</option>
                  <option value="4th">4th Year</option>
                </select>
              ) : (
                <p className="font-body text-base text-text-primary">{profile.year}</p>
              )}
            </div>
          </div>
        </div>

        {/* Save Button */}
        {isEditing && (
          <div className="flex gap-3">
            <button
              onClick={() => setIsEditing(false)}
              className="flex-1 rounded-sm border-2 border-neon-cyan bg-neon-cyan px-6 py-3 font-heading text-sm font-semibold uppercase tracking-wider text-cyber-bg transition-all duration-200 hover:shadow-cyber-cyan-lg"
            >
              Save Changes
            </button>
            <button
              onClick={() => {
                setProfile(initialProfile);
                setIsEditing(false);
              }}
              className="flex-1 rounded-sm border-2 border-border-subtle px-6 py-3 font-heading text-sm font-semibold uppercase tracking-wider text-text-muted transition-all duration-200 hover:border-neon-cyan hover:text-neon-cyan"
            >
              Discard
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
