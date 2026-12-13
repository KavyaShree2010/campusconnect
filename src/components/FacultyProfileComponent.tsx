"use client";

import { useState } from "react";
import { FacultyProfile } from "@/lib/dashboard-data";

interface FacultyProfileComponentProps {
  initialProfile: FacultyProfile;
}

export default function FacultyProfileComponent({
  initialProfile,
}: FacultyProfileComponentProps) {
  const [profile, setProfile] = useState<FacultyProfile>(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);

  const handleSave = () => {
    setIsEditing(false);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl tracking-wide text-text-primary">
            Profile Settings
          </h2>
          <p className="mt-1 font-body text-sm text-text-muted">
            Manage your faculty coordinator information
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

      {/* Saved Notification */}
      {savedMessage && (
        <div className="rounded-micro border border-neon-cyan bg-neon-cyan/10 p-4 font-body text-sm text-neon-cyan">
            Profile updated successfully
        </div>
      )}

      {/* Profile Form */}
      <div className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-8 backdrop-blur-glass">
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Name */}
          <div>
            <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
              Faculty Coordinator Name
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
            {isEditing ? (
              <input
                type="email"
                value={profile.email}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full rounded-sm border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
              />
            ) : (
              <p className="font-body text-base text-text-primary">{profile.email}</p>
            )}
          </div>

          {/* Mobile */}
          <div>
            <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
              Mobile Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                value={profile.mobile}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, mobile: e.target.value }))
                }
                className="w-full rounded-sm border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
              />
            ) : (
              <p className="font-body text-base text-text-primary">{profile.mobile}</p>
            )}
          </div>

          {/* Department */}
          <div>
            <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
              Department / Club Name
            </label>
            {isEditing ? (
              <input
                type="text"
                value={profile.department}
                onChange={(e) =>
                  setProfile((prev) => ({ ...prev, department: e.target.value }))
                }
                className="w-full rounded-sm border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
              />
            ) : (
              <p className="font-body text-base text-text-primary">{profile.department}</p>
            )}
          </div>

          {/* Institution */}
          <div className="sm:col-span-2">
            <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
              Institution
            </label>
            {isEditing ? (
              <select
                value={profile.institution}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    institution: e.target.value as "E&T" | "S&H" | "Dental",
                  }))
                }
                className="w-full rounded-sm border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
              >
                <option value="E&T">E&T</option>
                <option value="S&H">S&H</option>
                <option value="Dental">Dental</option>
              </select>
            ) : (
              <p className="font-body text-base text-text-primary">{profile.institution}</p>
            )}
          </div>
        </div>

        {/* Save Button */}
        {isEditing && (
          <div className="mt-8 flex gap-3">
            <button
              onClick={handleSave}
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

