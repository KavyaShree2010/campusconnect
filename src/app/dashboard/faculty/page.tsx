"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FacultyProfile,
  EventItem,
  EventRegistration,
  AnnouncementItem,
} from "@/lib/dashboard-data";
import {
  ensureDashboardStoreInitialized,
  getStoredFacultyProfile,
  getStoredEvents,
  getStoredRegistrations,
  setStoredFacultyProfile,
  setStoredEvents,
  setStoredRegistrations,
  subscribeDashboardSync,
  getStoredAnnouncements,
  setStoredAnnouncements,
} from "@/lib/dashboard-store";

type EventForm = {
  title: string;
  description: string;
  dateTime: string;
  venue: string;
  department: string;
  targetAudience: "all" | "institution" | "department";
  targetDepartment: string;
  tags: string;
  imageUrl: string;
  imageName: string;
  certificateTemplateUrl: string;
  certificateTemplateName: string;
};

type AnnouncementForm = {
  title: string;
  message: string;
  type: "exam" | "holiday" | "general";
  startDate: string;
  endDate: string;
};

type FacultyTab = "home" | "create" | "profile" | "announcements";

const initialForm: EventForm = {
  title: "",
  description: "",
  dateTime: "",
  venue: "",
  department: "",
  targetAudience: "all",
  targetDepartment: "",
  tags: "",
  imageUrl: "",
  imageName: "",
  certificateTemplateUrl: "",
  certificateTemplateName: "",
};

const initialAnnouncementForm: AnnouncementForm = {
  title: "",
  message: "",
  type: "general",
  startDate: "",
  endDate: "",
};

function formatDate(dateTime: string) {
  return new Date(dateTime).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function FacultyDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FacultyTab>("home");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [profile, setProfile] = useState<FacultyProfile>({
    name: "",
    email: "",
    mobile: "",
    department: "",
    institution: "E&T",
  });
  const [form, setForm] = useState<EventForm>(initialForm);
  const [announcementForm, setAnnouncementForm] = useState<AnnouncementForm>(initialAnnouncementForm);
  const [editEventId, setEditEventId] = useState<string | null>(null);
  const [editAnnouncementId, setEditAnnouncementId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [announcementError, setAnnouncementError] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    const sync = async () => {
      await ensureDashboardStoreInitialized();
      setProfile(getStoredFacultyProfile());
      setAnnouncements(getStoredAnnouncements());
      setEvents(getStoredEvents());
      setRegistrations(getStoredRegistrations());
    };

    void sync();
    return subscribeDashboardSync(() => {
      void sync();
    });
  }, []);

  const now = new Date();

  const upsertEvent = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!form.title || !form.description || !form.dateTime || !form.venue || !form.department || !form.tags) {
      setFormError("All event fields are required.");
      return;
    }

    if (form.targetAudience === "department" && !form.targetDepartment.trim()) {
      setFormError("Target department is required for department-specific events.");
      return;
    }

    const selectedDate = new Date(form.dateTime);
    if (selectedDate <= now) {
      setFormError("Event date must be in the future.");
      return;
    }

    const payload: EventItem = {
      id: editEventId ?? `evt-${Date.now()}`,
      title: form.title,
      description: form.description,
      dateTime: form.dateTime,
      venue: form.venue,
      eventType: "technical",
      institution: profile.institution,
      department: form.department,
      targetAudience: form.targetAudience,
      targetDepartment: form.targetAudience === "department" ? form.targetDepartment : undefined,
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      imageUrl: form.imageUrl || undefined,
      certificateTemplateUrl: form.certificateTemplateUrl || undefined,
      status: "published",
    };

    const nextEvents = !editEventId
      ? [payload, ...events]
      : events.map((item) => (item.id === editEventId ? payload : item));
    setEvents(nextEvents);
    setStoredEvents(nextEvents);

    setForm(initialForm);
    setEditEventId(null);
    setActiveTab("home");
  };

  const startEdit = (event: EventItem) => {
    setActiveTab("create");
    setEditEventId(event.id);
    setForm({
      title: event.title,
      description: event.description,
      dateTime: event.dateTime.slice(0, 16),
      venue: event.venue,
      department: event.department,
      targetAudience: event.targetAudience ?? "all",
      targetDepartment: event.targetDepartment ?? event.department,
      tags: event.tags.join(", "),
      imageUrl: event.imageUrl ?? "",
      imageName: event.imageUrl ? "Uploaded Image" : "",
      certificateTemplateUrl: event.certificateTemplateUrl ?? "",
      certificateTemplateName: event.certificateTemplateUrl ? "Uploaded Template" : "",
    });
  };

  const handleEventImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setForm((prev) => ({
        ...prev,
        imageUrl: result,
        imageName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleCertificateTemplateUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setForm((prev) => ({
        ...prev,
        certificateTemplateUrl: result,
        certificateTemplateName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const deleteEvent = (eventId: string) => {
    const nextEvents = events.filter((event) => event.id !== eventId);
    const nextRegistrations = registrations.filter((item) => item.eventId !== eventId);
    setEvents(nextEvents);
    setRegistrations(nextRegistrations);
    setStoredEvents(nextEvents);
    setStoredRegistrations(nextRegistrations);
    if (editEventId === eventId) {
      setEditEventId(null);
      setForm(initialForm);
    }
  };

  const signOut = () => {
    const confirmed = window.confirm("Are you sure you want to sign out?");
    if (!confirmed) return;
    document.cookie = "cc_email=; path=/; max-age=0; samesite=lax";
    document.cookie = "cc_role=; path=/; max-age=0; samesite=lax";
    router.push("/sign-in");
  };

  const saveProfile = () => {
    setStoredFacultyProfile(profile);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 1800);
  };

  const upsertAnnouncement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAnnouncementError("");

    if (!announcementForm.title || !announcementForm.message || !announcementForm.startDate || !announcementForm.endDate) {
      setAnnouncementError("All announcement fields are required.");
      return;
    }

    const startDate = new Date(announcementForm.startDate);
    const endDate = new Date(announcementForm.endDate);

    if (startDate > endDate) {
      setAnnouncementError("Start date must be before end date.");
      return;
    }

    const payload: AnnouncementItem = {
      id: editAnnouncementId ?? `ann-${Date.now()}`,
      title: announcementForm.title,
      message: announcementForm.message,
      type: announcementForm.type,
      startDate: announcementForm.startDate,
      endDate: announcementForm.endDate,
      createdBy: profile.name,
      createdAt: new Date().toISOString(),
    };

    const nextAnnouncements = !editAnnouncementId
      ? [payload, ...announcements]
      : announcements.map((item) => (item.id === editAnnouncementId ? payload : item));

    setAnnouncements(nextAnnouncements);
    setStoredAnnouncements(nextAnnouncements);
    setAnnouncementForm(initialAnnouncementForm);
    setEditAnnouncementId(null);
  };

  const startEditAnnouncement = (announcement: AnnouncementItem) => {
    setEditAnnouncementId(announcement.id);
    setAnnouncementForm({
      title: announcement.title,
      message: announcement.message,
      type: announcement.type,
      startDate: announcement.startDate,
      endDate: announcement.endDate,
    });
  };

  const deleteAnnouncement = (announcementId: string) => {
    const nextAnnouncements = announcements.filter((ann) => ann.id !== announcementId);
    setAnnouncements(nextAnnouncements);
    setStoredAnnouncements(nextAnnouncements);
    if (editAnnouncementId === announcementId) {
      setEditAnnouncementId(null);
      setAnnouncementForm(initialAnnouncementForm);
    }
  };

  const navItemClass = (selected: boolean) =>
    [
      "rounded-micro px-4 py-2 font-tech text-xs uppercase tracking-[0.14em] transition-all",
      selected
        ? "border border-neon-cyan bg-neon-cyan/10 text-neon-cyan"
        : "border border-transparent text-text-muted hover:border-neon-cyan/50 hover:text-neon-cyan",
    ].join(" ");

  return (
    <main className="flex-1 bg-cyber-bg text-text-primary overflow-auto hidden-scrollbar">
      <nav className="sticky top-0 z-40 border-b border-neon-cyan/20 bg-cyber-bg/95 backdrop-blur-lg">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button
            onClick={() => setActiveTab("home")}
            className="font-heading text-sm uppercase tracking-[0.14em] text-text-primary"
          >
            CampusConnect Faculty
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setActiveTab("home")} className={navItemClass(activeTab === "home")}>Home</button>
            <button onClick={() => setActiveTab("create")} className={navItemClass(activeTab === "create")}>Create Event</button>
            <button onClick={() => setActiveTab("announcements")} className={navItemClass(activeTab === "announcements")}>Announcements</button>
            <button onClick={() => setActiveTab("profile")} className={navItemClass(activeTab === "profile")}>Profile</button>
          </div>
          <button
            onClick={signOut}
            className="rounded-micro border border-neon-cyan px-4 py-2 font-tech text-xs uppercase tracking-[0.14em] text-neon-cyan transition-all hover:bg-neon-cyan hover:text-cyber-bg"
          >
            Sign Out
          </button>
        </div>
      </nav>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "profile" && (
        <section className="mb-8 space-y-4 rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
          <div>
            <h2 className="font-heading text-2xl tracking-wide text-text-primary">Coordinator Profile</h2>
            <p className="mt-1 font-body text-sm text-text-muted">Update and save your coordinator details.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              value={profile.name}
              onChange={(event) => setProfile((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Coordinator Name"
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
            />
            <input
              value={profile.email}
              onChange={(event) => setProfile((prev) => ({ ...prev, email: event.target.value }))}
              placeholder="Coordinator Email"
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
            />
            <input
              value={profile.mobile}
              onChange={(event) => setProfile((prev) => ({ ...prev, mobile: event.target.value }))}
              placeholder="Coordinator Mobile"
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
            />
            <input
              value={profile.department}
              onChange={(event) => setProfile((prev) => ({ ...prev, department: event.target.value }))}
              placeholder="Department"
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
            />
            <select
              value={profile.institution}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  institution: event.target.value as FacultyProfile["institution"],
                }))
              }
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
            >
              <option value="E&T">E&T</option>
              <option value="S&H">S&H</option>
              <option value="Dental">Dental</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={saveProfile} className="btn-primary">Save Profile</button>
            {profileSaved && <p className="font-tech text-xs uppercase tracking-wider text-neon-cyan">Profile Saved</p>}
          </div>
        </section>
        )}

        {/* Announcements Section */}
        {activeTab === "announcements" && (
        <>
        <section className="mb-8 space-y-4 rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
          <div>
            <h2 className="font-heading text-2xl tracking-wide text-text-primary">
              {editAnnouncementId ? "Edit Announcement" : "Create Announcement"}
            </h2>
            <p className="mt-1 font-body text-sm text-text-muted">
              {editAnnouncementId ? "Update announcement details" : "Create a new announcement for all students"}
            </p>
          </div>

          <form className="space-y-4" onSubmit={upsertAnnouncement}>
            {/* Title Input */}
            <input
              value={announcementForm.title}
              onChange={(event) => setAnnouncementForm((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Announcement Title"
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
            />

            {/* Message */}
            <textarea
              value={announcementForm.message}
              onChange={(event) => setAnnouncementForm((prev) => ({ ...prev, message: event.target.value }))}
              placeholder="Announcement Message"
              rows={3}
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
            />

            {/* Type */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">Type</label>
              <select
                value={announcementForm.type}
                onChange={(event) => setAnnouncementForm((prev) => ({ ...prev, type: event.target.value as "exam" | "holiday" | "general" }))}
                className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
              >
                <option value="general">General</option>
                <option value="exam">Exam</option>
                <option value="holiday">Holiday</option>
              </select>
            </div>

            {/* Start & End Dates */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">Start Date</label>
                <input
                  type="datetime-local"
                  value={announcementForm.startDate}
                  onChange={(event) => setAnnouncementForm((prev) => ({ ...prev, startDate: event.target.value }))}
                  className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              </div>
              <div>
                <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">End Date</label>
                <input
                  type="datetime-local"
                  value={announcementForm.endDate}
                  onChange={(event) => setAnnouncementForm((prev) => ({ ...prev, endDate: event.target.value }))}
                  className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              </div>
            </div>

            {/* Error Message */}
            {announcementError && (
              <div className="rounded-micro border border-neon-magenta bg-neon-magenta/10 p-4">
                <p className="font-body text-sm text-neon-magenta">{announcementError}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                className="border-2 border-neon-cyan bg-neon-cyan px-6 py-3 font-heading text-sm font-semibold tracking-wide text-cyber-bg transition-all duration-200 hover:shadow-cyber-cyan-lg"
              >
                {editAnnouncementId ? "Update Announcement" : "Create Announcement"}
              </button>
              {editAnnouncementId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditAnnouncementId(null);
                    setAnnouncementForm(initialAnnouncementForm);
                    setAnnouncementError("");
                  }}
                  className="border border-border-subtle px-6 py-3 font-body text-sm font-medium text-text-muted transition-all duration-200 hover:border-neon-cyan hover:text-neon-cyan"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Manage Announcements Section */}
        <section className="space-y-4 rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
          <div>
            <h2 className="font-heading text-2xl tracking-wide text-text-primary">Announcements</h2>
            <p className="mt-1 font-body text-sm text-text-muted">
              Total: {announcements.length} announcement{announcements.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="space-y-3">
            {announcements.length === 0 ? (
              <div className="rounded-micro border border-dashed border-border-subtle p-8 text-center">
                <p className="font-body text-sm text-text-muted">No announcements created yet. Create one to get started!</p>
              </div>
            ) : (
              announcements.map((announcement) => (
                <article
                  key={announcement.id}
                  className="flex flex-col gap-4 rounded-micro border border-border-subtle bg-cyber-bg p-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex-1">
                    <h3 className="font-heading text-lg text-text-primary">{announcement.title}</h3>
                    <p className="mt-2 font-body text-sm text-text-muted line-clamp-2">{announcement.message}</p>
                    <p className="mt-2 font-tech text-xs text-text-muted">
                      📅 {new Date(announcement.startDate).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} → {new Date(announcement.endDate).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                    <p className="mt-1 font-tech text-xs text-neon-cyan uppercase tracking-wider">
                      Type: {announcement.type}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => startEditAnnouncement(announcement)}
                      className="border border-neon-cyan px-4 py-2 font-body text-sm font-medium text-neon-cyan transition-all duration-200 hover:bg-neon-cyan hover:text-cyber-bg"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteAnnouncement(announcement.id)}
                      className="border border-neon-magenta px-4 py-2 font-body text-sm font-medium text-neon-magenta transition-all duration-200 hover:bg-neon-magenta hover:text-cyber-bg"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
        </>
        )}

        {/* Create Event Section */}
        {activeTab === "create" && (
        <section className="mb-8 space-y-4 rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
          <div>
            <h2 className="font-heading text-2xl tracking-wide text-text-primary">
              {editEventId ? "Edit Event" : "Create Event"}
            </h2>
            <p className="mt-1 font-body text-sm text-text-muted">
              {editEventId ? "Update event details" : "Create a new event for your campus"}
            </p>
          </div>

          <form className="space-y-4" onSubmit={upsertEvent}>
            {/* Title Input */}
            <input
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="Event Title"
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
            />

            {/* Description */}
            <textarea
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              placeholder="Event Description"
              rows={3}
              className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
            />

            {/* Date & Venue */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">Date & Time</label>
                <input
                  type="datetime-local"
                  value={form.dateTime}
                  onChange={(event) => setForm((prev) => ({ ...prev, dateTime: event.target.value }))}
                  className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              </div>
              <div>
                <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">Venue</label>
                <input
                  value={form.venue}
                  onChange={(event) => setForm((prev) => ({ ...prev, venue: event.target.value }))}
                  placeholder="Event Venue"
                  className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              </div>
            </div>

            {/* Department & Tags */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">Department</label>
                <input
                  value={form.department}
                  onChange={(event) => setForm((prev) => ({ ...prev, department: event.target.value }))}
                  placeholder="Department or Club Name"
                  className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              </div>
              <div>
                <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">Tags</label>
                <input
                  value={form.tags}
                  onChange={(event) => setForm((prev) => ({ ...prev, tags: event.target.value }))}
                  placeholder="Tags (comma separated)"
                  className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                />
              </div>
            </div>

            {/* Target Audience */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">Target Audience</label>
                <select
                  value={form.targetAudience}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      targetAudience: event.target.value as EventForm["targetAudience"],
                      targetDepartment:
                        event.target.value === "department"
                          ? prev.targetDepartment || prev.department
                          : "",
                    }))
                  }
                  className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                >
                  <option value="all">All Students</option>
                  <option value="institution">Only {profile.institution} Students</option>
                  <option value="department">Specific Department</option>
                </select>
              </div>

              {form.targetAudience === "department" && (
                <div>
                  <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">Target Department</label>
                  <input
                    value={form.targetDepartment}
                    onChange={(event) => setForm((prev) => ({ ...prev, targetDepartment: event.target.value }))}
                    placeholder="e.g. CSE"
                    className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan focus:shadow-cyber-cyan"
                  />
                </div>
              )}
            </div>

            {/* Event Image Upload */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Event Image (Optional)
              </label>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={handleEventImageUpload}
                className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary file:mr-4 file:border-0 file:bg-neon-magenta file:px-3 file:py-1 file:text-xs file:font-semibold file:text-cyber-bg outline-none transition-all focus:border-neon-cyan"
              />
              {form.imageName && (
                <p className="mt-2 font-tech text-xs text-neon-magenta">
                  Image: {form.imageName}
                </p>
              )}
            </div>

            {/* Certificate Template Upload */}
            <div>
              <label className="block font-body text-xs uppercase tracking-widest text-text-muted mb-2">
                Certificate Template (Optional)
              </label>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={handleCertificateTemplateUpload}
                className="w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary file:mr-4 file:border-0 file:bg-neon-cyan file:px-3 file:py-1 file:text-xs file:font-semibold file:text-cyber-bg outline-none transition-all focus:border-neon-cyan"
              />
              {form.certificateTemplateName && (
                <p className="mt-2 font-tech text-xs text-neon-cyan">
                  Template: {form.certificateTemplateName}
                </p>
              )}
            </div>

            {/* Error Message */}
            {formError && (
              <div className="rounded-micro border border-neon-magenta bg-neon-magenta/10 p-4">
                <p className="font-body text-sm text-neon-magenta">{formError}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                className="border-2 border-neon-cyan bg-neon-cyan px-6 py-3 font-heading text-sm font-semibold tracking-wide text-cyber-bg transition-all duration-200 hover:shadow-cyber-cyan-lg"
              >
                {editEventId ? "Update Event" : "Create Event"}
              </button>
              {editEventId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditEventId(null);
                    setForm(initialForm);
                    setFormError("");
                  }}
                  className="border border-border-subtle px-6 py-3 font-body text-sm font-medium text-text-muted transition-all duration-200 hover:border-neon-cyan hover:text-neon-cyan"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>
        )}

        {/* Manage Events Section */}
        {activeTab === "home" && (
        <>
        <section className="mb-8 space-y-4 rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
          <div>
            <h2 className="font-heading text-2xl tracking-wide text-text-primary">My Events</h2>
            <p className="mt-1 font-body text-sm text-text-muted">
              Total: {events.length} event{events.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="space-y-3">
            {events.length === 0 ? (
              <div className="rounded-micro border border-dashed border-border-subtle p-8 text-center">
                <p className="font-body text-sm text-text-muted">No events created yet. Create one to get started!</p>
              </div>
            ) : (
              events.map((event) => (
                <article
                  key={event.id}
                  className="flex flex-col gap-4 rounded-micro border border-border-subtle bg-cyber-bg p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex-1">
                    {event.imageUrl && (
                      <div className="mb-3 h-28 w-full overflow-hidden rounded-micro border border-border-subtle bg-cyber-surface/30 sm:h-24 sm:max-w-xs">
                        <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <h3 className="font-heading text-lg text-text-primary">{event.title}</h3>
                    <p className="mt-1 font-tech text-xs text-text-muted">
                      📅 {formatDate(event.dateTime)} • 📍 {event.venue}
                    </p>
                    <p className="mt-1 font-tech text-xs text-neon-cyan uppercase tracking-wider">
                      {event.department}
                    </p>
                    <p className="mt-1 font-tech text-xs text-text-muted uppercase tracking-wider">
                      Registrations: {registrations.filter((entry) => entry.eventId === event.id).length}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => router.push(`/dashboard/faculty/event/${event.id}`)}
                      className="border border-neon-cyan px-4 py-2 font-body text-sm font-medium text-neon-cyan transition-all duration-200 hover:bg-neon-cyan hover:text-cyber-bg"
                    >
                      Open Event
                    </button>
                    <button
                      onClick={() => startEdit(event)}
                      className="border border-neon-cyan px-4 py-2 font-body text-sm font-medium text-neon-cyan transition-all duration-200 hover:bg-neon-cyan hover:text-cyber-bg"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteEvent(event.id)}
                      className="border border-neon-magenta px-4 py-2 font-body text-sm font-medium text-neon-magenta transition-all duration-200 hover:bg-neon-magenta hover:text-cyber-bg"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
        </>
        )}
      </div>
    </main>
  );
}

