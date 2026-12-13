"use client";

import { useParams, useRouter } from "next/navigation";
import { EventItem, StudentProfile } from "@/lib/dashboard-data";
import { useEffect, useState, useMemo } from "react";
import {
  ensureDashboardStoreInitialized,
  getStoredEvents,
  getStoredRegistrations,
  getStoredSavedEvents,
  getStoredStudentProfile,
  addEventToSaved,
  removeEventFromSaved,
  setStoredRegistrations,
  subscribeDashboardSync,
} from "@/lib/dashboard-store";

function formatDate(dateTime: string) {
  return new Date(dateTime).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  const [events, setEvents] = useState<EventItem[]>([]);
  const [registrations, setRegistrations] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [profile, setProfile] = useState<StudentProfile>({
    name: "",
    email: "",
    year: "1st",
    branch: "",
    rollNumber: "",
    institution: "E&T",
    mobileNumber: "",
  });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const sync = async () => {
      await ensureDashboardStoreInitialized();
      setEvents(getStoredEvents());
      const storedProfile = getStoredStudentProfile();
      setProfile(storedProfile);
      const allRegistrations = getStoredRegistrations();
      setRegistrations(
        allRegistrations
          .filter((entry) => entry.studentEmail === storedProfile.email)
          .map((entry) => entry.eventId)
      );
      setSaved(getStoredSavedEvents());
      setIsReady(true);
    };

    void sync();
    return subscribeDashboardSync(() => {
      void sync();
    });
  }, []);

  const event = useMemo(() => events.find((e) => e.id === eventId), [eventId, events]);
  const relatedEvents = useMemo(
    () =>
      events
        .filter(
          (e) =>
            e.id !== eventId &&
            event &&
            e.institution === event.institution &&
            e.status === "published"
        )
        .slice(0, 3),
    [event, eventId, events]
  );

  if (!isReady) {
    return (
      <main className="flex-1 bg-cyber-bg text-text-primary overflow-auto hidden-scrollbar">
        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-8">
            <p className="font-tech text-xs uppercase tracking-[0.14em] text-neon-cyan">Loading event details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="flex-1 bg-cyber-bg text-text-primary overflow-auto hidden-scrollbar">
        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-micro border border-border-subtle bg-cyber-surface p-8 text-center">
            <h1 className="font-heading text-2xl tracking-wide text-text-primary">Event Not Found</h1>
            <p className="mt-4 font-body text-sm text-text-muted">The event you're looking for doesn't exist.</p>
            <button
              onClick={() => router.back()}
              className="mt-6 btn-primary"
            >
              Go Back
            </button>
          </div>
        </div>
      </main>
    );
  }

  const alreadyRegistered = registrations.includes(event.id);
  const isSaved = saved.includes(event.id);

  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const audience = event.targetAudience ?? "all";
  const isEligible = (() => {
    if (audience === "all") return true;
    if (audience === "institution") return profile.institution === event.institution;
    const targetDept = event.targetDepartment ?? event.department;
    const profileBranch = normalize(profile.branch);
    const eventDept = normalize(targetDept);
    return profile.institution === event.institution && (profileBranch === eventDept || profileBranch.includes(eventDept) || eventDept.includes(profileBranch));
  })();

  const ineligibilityReason =
    audience === "institution"
      ? `Only ${event.institution} students can register`
      : audience === "department"
        ? `Only ${(event.targetDepartment ?? event.department)} students can register`
        : "Not eligible";

  const handleRegister = () => {
    if (!alreadyRegistered && isEligible) {
      const allRegistrations = getStoredRegistrations();
      const next = [
        ...allRegistrations,
        {
          eventId: event.id,
          studentName: profile.name,
          studentEmail: profile.email,
          status: "registered" as const,
        },
      ];
      setStoredRegistrations(next);
      setRegistrations((prev) => [...prev, event.id]);
    }
  };

  const handleSave = () => {
    setSaved((prev) => {
      const next = isSaved ? prev.filter((id) => id !== event.id) : [...prev, event.id];
      if (isSaved) {
        removeEventFromSaved(event.id);
      } else {
        addEventToSaved(event.id);
      }
      return next;
    });
  };

  return (
    <main className="flex-1 bg-cyber-bg text-text-primary overflow-auto hidden-scrollbar">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 font-tech text-sm uppercase tracking-wider text-neon-cyan transition-all hover:gap-3"
        >
          ← Back to Events
        </button>

        {/* Event Hero Section */}
        <article className="rounded-micro border border-border-subtle bg-cyber-surface/40 overflow-hidden backdrop-blur-glass">
          {/* Event Image */}
          {event.imageUrl && (
            <div className="relative h-64 w-full bg-cyber-bg overflow-hidden sm:h-80">
              <img
                src={event.imageUrl}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Event Info */}
          <div className="p-6 sm:p-8">
            <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex-1">
                <div className="flex flex-wrap gap-3 mb-3">
                  <span className="rounded-micro border border-neon-cyan bg-neon-cyan/10 px-3 py-1 font-tech text-xs uppercase text-neon-cyan">
                    {event.eventType === "technical" ? "🔧 Technical" : "🎯 Non-Technical"}
                  </span>
                  <span className="rounded-micro border border-border-subtle px-3 py-1 font-tech text-xs uppercase text-text-muted">
                    {event.institution}
                  </span>
                </div>
                <h1 className="font-heading text-3xl sm:text-4xl tracking-wide text-text-primary">{event.title}</h1>
              </div>

              {alreadyRegistered && (
                <div className="rounded-micro border border-neon-cyan bg-neon-cyan/10 px-4 py-3 font-tech text-xs uppercase text-neon-cyan">
                  ✓ Registered
                </div>
              )}
            </div>

            {/* Event Description */}
            <p className="font-body text-base leading-relaxed text-text-muted mb-8">{event.description}</p>

            {/* Event Details Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8 border-t border-border-subtle pt-8">
              <div>
                <p className="font-tech text-xs uppercase tracking-widest text-text-muted">Date & Time</p>
                <p className="mt-2 font-body text-sm text-text-primary">{formatDate(event.dateTime)}</p>
              </div>
              <div>
                <p className="font-tech text-xs uppercase tracking-widest text-text-muted">Venue</p>
                <p className="mt-2 font-body text-sm text-text-primary">📍 {event.venue}</p>
              </div>
              <div>
                <p className="font-tech text-xs uppercase tracking-widest text-text-muted">Department</p>
                <p className="mt-2 font-body text-sm text-neon-cyan">{event.department}</p>
              </div>
              <div>
                <p className="font-tech text-xs uppercase tracking-widest text-text-muted">Status</p>
                <p className="mt-2 font-body text-sm text-text-primary capitalize">{event.status}</p>
              </div>
            </div>

            {/* Tags */}
            {event.tags.length > 0 && (
              <div className="mb-8 border-t border-border-subtle pt-6">
                <p className="font-tech text-xs uppercase tracking-widest text-text-muted mb-3">Topics</p>
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span key={tag} className="rounded-micro border border-border-subtle px-3 py-2 font-tech text-xs text-text-muted">
                      #{tag.toLowerCase()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
              <button
                onClick={handleRegister}
                disabled={alreadyRegistered || !isEligible}
                className={`flex-1 py-3 font-heading uppercase tracking-wider transition-all ${
                  alreadyRegistered || !isEligible
                    ? "btn-secondary disabled:opacity-50"
                    : "btn-primary"
                }`}
              >
                {alreadyRegistered ? "✓ Already Registered" : isEligible ? "Register Now" : "Not Eligible"}
              </button>
              <button
                onClick={handleSave}
                className={`flex-1 py-3 font-heading uppercase tracking-wider transition-all ${
                  isSaved
                    ? "bg-neon-cyan text-cyber-bg border-neon-cyan"
                    : "border border-neon-cyan text-neon-cyan"
                } rounded-micro`}
              >
                {isSaved ? "★ Saved" : "☆ Save for Later"}
              </button>
            </div>
            {!isEligible && (
              <p className="mt-3 font-tech text-xs uppercase tracking-wider text-neon-magenta">
                {ineligibilityReason}
              </p>
            )}
          </div>
        </article>

        {/* Related Events */}
        {relatedEvents.length > 0 && (
          <section className="mt-12">
            <h2 className="font-heading text-2xl tracking-wide text-text-primary mb-6">Related Events</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {relatedEvents.map((relatedEvent) => (
                <article
                  key={relatedEvent.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => router.push(`/events/${relatedEvent.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(`/events/${relatedEvent.id}`);
                    }
                  }}
                  className="glass-hover rounded-micro border border-border-subtle p-4 cursor-pointer transition-all outline-none focus:border-neon-cyan"
                >
                  {relatedEvent.imageUrl && (
                    <div className="w-full h-32 bg-cyber-surface mb-3 rounded-micro overflow-hidden">
                      <img
                        src={relatedEvent.imageUrl}
                        alt={relatedEvent.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <h3 className="font-heading text-sm tracking-wide text-text-primary line-clamp-2">{relatedEvent.title}</h3>
                  <p className="mt-2 font-tech text-xs text-text-muted">📅 {formatDate(relatedEvent.dateTime)}</p>
                  <p className="mt-1 font-tech text-xs text-neon-cyan uppercase">{relatedEvent.department}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
