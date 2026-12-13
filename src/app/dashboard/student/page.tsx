"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EventItem,
  EventRegistration,
  StudentProfile,
  AnnouncementItem,
  institutionDepartments,
} from "@/lib/dashboard-data";
import { StudentNavbar } from "@/components/StudentNavbar";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import {
  ensureDashboardStoreInitialized,
  getStoredEvents,
  getStoredRegistrations,
  getStoredStudentProfile,
  setStoredStudentProfile,
  setStoredRegistrations,
  subscribeDashboardSync,
  getStoredAnnouncements,
  getStoredSavedEvents,
  addEventToSaved,
  removeEventFromSaved,
} from "@/lib/dashboard-store";

const STUDENT_VIEW_MODE_KEY = "cc_student_event_view";

function formatDate(dateTime: string) {
  return new Date(dateTime).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function StudentDashboardPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const [institution, setInstitution] = useState("all");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [savedEventIds, setSavedEventIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"all" | "saved">("all");
  const [profile, setProfile] = useState<StudentProfile>({
    name: "",
    email: "",
    year: "1st",
    branch: "",
    rollNumber: "",
    institution: "E&T",
    mobileNumber: "",
  });

  useEffect(() => {
    const sync = async () => {
      await ensureDashboardStoreInitialized();
      setProfile(getStoredStudentProfile());
      setAnnouncements(getStoredAnnouncements());
      setSavedEventIds(getStoredSavedEvents());
      setEvents(getStoredEvents());
      setRegistrations(getStoredRegistrations());
    };

    void sync();

    const readViewMode = () => {
      const stored = localStorage.getItem(STUDENT_VIEW_MODE_KEY);
      setViewMode(stored === "saved" ? "saved" : "all");
    };

    readViewMode();
    window.addEventListener("cc-student-view-mode-changed", readViewMode);
    const unsubscribeDashboard = subscribeDashboardSync(() => {
      void sync();
    });
    return () => {
      window.removeEventListener("cc-student-view-mode-changed", readViewMode);
      unsubscribeDashboard();
    };
  }, []);

  const handleProfileUpdate = (nextProfile: StudentProfile) => {
    setProfile(nextProfile);
    setStoredStudentProfile(nextProfile);
  };

  const isSavedView = viewMode === "saved";

  const publishedEvents = useMemo(
    () => {
      const published = events.filter((event) => event.status === "published");
      if (viewMode === "saved") {
        return published.filter((event) => savedEventIds.includes(event.id));
      }
      return published;
    },
    [events, viewMode, savedEventIds]
  );

  const departments = useMemo(
    () => {
      if (institution !== "all") {
        return ["all", ...(institutionDepartments[institution as keyof typeof institutionDepartments] ?? [])];
      }
      return ["all", ...Array.from(new Set(publishedEvents.map((event) => event.department)))];
    },
    [institution, publishedEvents]
  );

  const institutions = useMemo(
    () => ["all", ...Array.from(new Set(publishedEvents.map((event) => event.institution)))],
    [publishedEvents]
  );

  const filteredEvents = useMemo(() => {
    return publishedEvents.filter((event) => {
      const matchesQuery =
        event.title.toLowerCase().includes(query.toLowerCase()) ||
        event.description.toLowerCase().includes(query.toLowerCase()) ||
        event.tags.join(" ").toLowerCase().includes(query.toLowerCase());
      const matchesDepartment = department === "all" || event.department === department;
      const matchesInstitution = institution === "all" || event.institution === institution;
      return matchesQuery && matchesDepartment && matchesInstitution;
    });
  }, [department, institution, publishedEvents, query]);

  useEffect(() => {
    if (!departments.includes(department)) {
      setDepartment("all");
    }
  }, [departments, department]);

  const myRegistrations = useMemo(
    () => registrations.filter((entry) => entry.studentEmail === profile.email),
    [registrations, profile.email]
  );

  const attended = myRegistrations.filter((entry) => entry.status === "attended");
  const registered = myRegistrations.filter((entry) => entry.status === "registered");

  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

  const isEligibleForEvent = (event: EventItem) => {
    const audience = event.targetAudience ?? "all";
    if (audience === "all") return true;
    if (audience === "institution") return profile.institution === event.institution;

    const targetDept = event.targetDepartment ?? event.department;
    const profileBranch = normalize(profile.branch);
    const eventDept = normalize(targetDept);
    return profile.institution === event.institution && (profileBranch === eventDept || profileBranch.includes(eventDept) || eventDept.includes(profileBranch));
  };

  const getIneligibilityReason = (event: EventItem) => {
    const audience = event.targetAudience ?? "all";
    if (audience === "institution") {
      return `Only ${event.institution} students can register`;
    }
    if (audience === "department") {
      return `Only ${(event.targetDepartment ?? event.department)} students can register`;
    }
    return "Not eligible";
  };

  const registerForEvent = (eventId: string) => {
    const alreadyRegistered = myRegistrations.some((entry) => entry.eventId === eventId);
    if (alreadyRegistered) return;

    const next = [
      ...registrations,
      {
        eventId,
        studentName: profile.name,
        studentEmail: profile.email,
        status: "registered" as const,
      },
    ];
    setRegistrations(next);
    setStoredRegistrations(next);
  };

  const getEventTitle = (eventId: string) => {
    const event = events.find((item) => item.id === eventId);
    return event?.title ?? "Event";
  };
  const toggleSaveEvent = (eventId: string) => {
    if (savedEventIds.includes(eventId)) {
      removeEventFromSaved(eventId);
      setSavedEventIds((prev) => prev.filter((id) => id !== eventId));
    } else {
      addEventToSaved(eventId);
      setSavedEventIds((prev) => [...prev, eventId]);
    }
  };
  const signOut = () => {
    const confirmed = window.confirm("Are you sure you want to sign out?");
    if (!confirmed) return;
    document.cookie = "cc_email=; path=/; max-age=0; samesite=lax";
    document.cookie = "cc_role=; path=/; max-age=0; samesite=lax";
    router.push("/sign-in");
  };

  return (
    <>
      <StudentNavbar profile={profile} onProfileUpdate={handleProfileUpdate} />
      <main className="flex-1 bg-cyber-bg text-text-primary overflow-auto hidden-scrollbar">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Announcements Banner */}
        {announcements.length > 0 && <AnnouncementBanner announcements={announcements} />}

        {/* Header Section */}
        <header className="section-header flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-tech text-xs uppercase tracking-widest text-neon-cyan">
              {isSavedView ? "Your curated list" : "Welcome back"}
            </p>
            <h1 className="mt-2 font-heading text-3xl tracking-wider text-text-primary">
              {isSavedView ? "Saved Events" : "Student Dashboard"}
            </h1>
            {isSavedView && (
              <p className="mt-2 font-body text-sm text-text-muted">
                Showing only events you saved. Switch to Home to explore all events.
              </p>
            )}
          </div>
          <button
            onClick={signOut}
            className="border-2 border-neon-magenta px-6 py-3 font-heading text-sm font-semibold tracking-wider text-neon-magenta transition-all duration-200 hover:bg-neon-magenta hover:text-cyber-bg"
          >
            Sign Out
          </button>
        </header>

        {/* Stats Section */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <article className="glass rounded-micro border border-border-subtle p-6">
            <p className="font-tech text-xs uppercase tracking-widest text-text-muted">{isSavedView ? "Saved Events" : "Total Events"}</p>
            <p className="mt-4 font-heading text-4xl text-neon-cyan">{publishedEvents.length}</p>
          </article>
          <article className="glass rounded-micro border border-border-subtle p-6">
            <p className="font-tech text-xs uppercase tracking-widest text-text-muted">My Registrations</p>
            <p className="mt-4 font-heading text-4xl text-neon-magenta">{registered.length}</p>
          </article>
          <article className="glass rounded-micro border border-border-subtle p-6">
            <p className="font-tech text-xs uppercase tracking-widest text-text-muted">Attended</p>
            <p className="mt-4 font-heading text-4xl text-neon-cyan">{attended.length}</p>
          </article>
        </section>

        {/* Browse Events Section */}
        <section className="mb-8 space-y-4 rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
          <div>
            <h2 className="font-heading text-2xl tracking-wide text-text-primary">{isSavedView ? "Saved Events" : "Browse Events"}</h2>
            <p className="mt-1 font-body text-sm text-text-muted">
              {isSavedView ? "Search your saved list and register when ready" : "Search and register for upcoming campus events"}
            </p>
          </div>

          {/* Search and Filter */}
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title or tag..."
              className="border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
            />
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
            >
              {departments.map((option) => (
                <option key={option} value={option} className="bg-cyber-bg">
                  {option === "all" ? "All Departments" : option}
                </option>
              ))}
            </select>
            <select
              value={institution}
              onChange={(event) => setInstitution(event.target.value)}
              className="border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary outline-none transition-all focus:border-neon-cyan"
            >
              {institutions.map((option) => (
                <option key={option} value={option} className="bg-cyber-bg">
                  {option === "all" ? "All Institutions" : option}
                </option>
              ))}
            </select>
          </div>

          {/* Events Grid */}
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredEvents.length === 0 ? (
              <div className="col-span-2 rounded-micro border border-dashed border-border-subtle p-8 text-center">
                <p className="font-body text-sm text-text-muted">No events match your search</p>
              </div>
            ) : (
              filteredEvents.map((event) => {
                const alreadyRegistered = myRegistrations.some((entry) => entry.eventId === event.id);
                const eligible = isEligibleForEvent(event);

                return (
                  <article
                    key={event.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => router.push(`/events/${event.id}`)}
                    onKeyDown={(eventKey) => {
                      if (eventKey.key === "Enter" || eventKey.key === " ") {
                        eventKey.preventDefault();
                        router.push(`/events/${event.id}`);
                      }
                    }}
                    className="glass-hover rounded-micro border border-border-subtle p-6 outline-none transition-all focus:border-neon-cyan"
                  >
                    {event.imageUrl && (
                      <div className="mb-4 h-36 w-full overflow-hidden rounded-micro border border-border-subtle bg-cyber-surface/20">
                        <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <h3 className="flex-1 font-heading text-lg tracking-wide text-text-primary">{event.title}</h3>
                      {alreadyRegistered && (
                        <span className="rounded-micro border border-neon-cyan bg-neon-cyan/10 px-3 py-1 font-tech text-xs text-neon-cyan">
                          Registered
                        </span>
                      )}
                    </div>
                    <p className="font-body text-sm text-text-muted">{event.description}</p>
                    <div className="mt-4 space-y-2 border-t border-border-subtle pt-4">
                      <p className="font-tech text-xs text-text-muted">Date: {formatDate(event.dateTime)}</p>
                      <p className="font-tech text-xs text-text-muted">Venue: {event.venue}</p>
                      <p className="font-tech text-xs text-neon-cyan uppercase tracking-wider">
                        {event.institution} - {event.department}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {event.tags.map((tag) => (
                        <span key={tag} className="rounded-micro border border-border-subtle px-3 py-1 font-tech text-xs text-text-muted">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="mt-6 space-y-2">
                      <button
                        onClick={(eventClick) => {
                          eventClick.stopPropagation();
                          registerForEvent(event.id);
                        }}
                        disabled={alreadyRegistered || !eligible}
                        className="w-full border-2 border-neon-cyan bg-neon-cyan px-4 py-3 font-heading text-sm font-semibold tracking-wide text-cyber-bg transition-all duration-200 hover:shadow-cyber-cyan-lg disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {alreadyRegistered ? "Already Registered" : eligible ? "Register" : "Not Eligible"}
                      </button>
                      {!eligible && (
                        <p className="font-tech text-xs text-neon-magenta uppercase tracking-wider">
                          {getIneligibilityReason(event)}
                        </p>
                      )}
                      <button
                        onClick={(eventClick) => {
                          eventClick.stopPropagation();
                          toggleSaveEvent(event.id);
                        }}
                        className={`w-full border-2 px-4 py-2 font-body text-sm font-medium transition-all duration-200 ${ 
                          savedEventIds.includes(event.id)
                            ? "border-neon-magenta bg-neon-magenta/10 text-neon-magenta"
                            : "border-border-subtle text-text-muted hover:border-neon-magenta hover:text-neon-magenta"
                        }`}
                      >
                        {savedEventIds.includes(event.id) ? "Saved" : "Save Event"}
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* My Events & History Section */}
        <section className="mb-8 grid gap-6 lg:grid-cols-2">
          <article className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
            <h2 className="font-heading text-xl tracking-wide text-text-primary">My Registrations</h2>
            <div className="mt-4 space-y-3">
              {registered.length === 0 ? (
                <p className="font-body text-sm text-text-muted">No active registrations.</p>
              ) : (
                registered.map((entry) => (
                  <div key={entry.eventId} className="rounded-micro border border-border-subtle bg-cyber-bg p-4">
                    <p className="font-body font-semibold text-text-primary">{getEventTitle(entry.eventId)}</p>
                    <p className="mt-1 font-tech text-xs text-neon-cyan uppercase tracking-wider">Registered</p>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
            <h2 className="font-heading text-xl tracking-wide text-text-primary">Attendance History</h2>
            <div className="mt-4 space-y-3">
              {attended.length === 0 ? (
                <p className="font-body text-sm text-text-muted">No attended events yet.</p>
              ) : (
                attended.map((entry) => (
                  <div key={entry.eventId} className="rounded-micro border border-border-subtle bg-cyber-bg p-4">
                    <p className="font-body font-semibold text-text-primary">{getEventTitle(entry.eventId)}</p>
                    <p className="mt-1 font-tech text-xs text-neon-cyan uppercase tracking-wider">Attended</p>
                  </div>
                ))
              )}
            </div>
          </article>
        </section>

        {/* Certificates Section */}
        <section className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-6 backdrop-blur-glass">
          <h2 className="font-heading text-xl tracking-wide text-text-primary">Certificates</h2>
          <div className="mt-4 rounded-micro border border-border-subtle bg-cyber-bg p-4">
            <p className="font-body text-sm text-text-muted">
              Download certificates from the History page where one-time download and name entry are enforced.
            </p>
            <button
              onClick={() => router.push("/dashboard/student/history")}
              className="mt-4 border border-neon-cyan px-4 py-2 font-heading text-xs uppercase tracking-wider text-neon-cyan transition-all duration-200 hover:bg-neon-cyan hover:text-cyber-bg"
            >
              Go to History
            </button>
          </div>
        </section>
        </div>
      </main>
    </>
  );
}


