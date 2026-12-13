"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CertificateItem, EventItem, EventRegistration } from "@/lib/dashboard-data";
import {
  ensureDashboardStoreInitialized,
  getStoredCertificates,
  getStoredEvents,
  getStoredRegistrations,
  setStoredCertificates,
  setStoredEvents,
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

const FACULTY_TAB_KEY = "cc_faculty_tab";
const FACULTY_EDIT_EVENT_KEY = "cc_faculty_edit_event_id";

export default function FacultyEventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  const [events, setEvents] = useState<EventItem[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const sync = async () => {
      await ensureDashboardStoreInitialized();
      setEvents(getStoredEvents());
      setRegistrations(getStoredRegistrations());
      setCertificates(getStoredCertificates());
      setIsReady(true);
    };

    void sync();
    return subscribeDashboardSync(() => {
      void sync();
    });
  }, []);

  const event = useMemo(() => events.find((item) => item.id === eventId), [eventId, events]);
  const eventRegistrations = useMemo(
    () => registrations.filter((entry) => entry.eventId === eventId),
    [eventId, registrations]
  );

  const markAttendance = (registration: EventRegistration) => {
    const next: EventRegistration[] = registrations.map((item) =>
      item.eventId === registration.eventId && item.studentEmail === registration.studentEmail
        ? { ...item, status: "attended" as const }
        : item
    );
    setRegistrations(next);
    setStoredRegistrations(next);
  };

  const assignCertificate = (registration: EventRegistration) => {
    if (!event) return;
    const certId = `cert-${registration.eventId}-${registration.studentEmail}`;
    const exists = certificates.some((item) => item.id === certId);
    if (exists || registration.status !== "attended") return;

    const next: CertificateItem[] = [
      ...certificates,
      {
        id: certId,
        eventId: event.id,
        eventTitle: event.title,
        issuedTo: registration.studentEmail,
        fileUrl: event.certificateTemplateUrl,
      },
    ];

    setCertificates(next);
    setStoredCertificates(next);
  };

  const deleteEvent = () => {
    if (!event) return;
    const nextEvents = events.filter((item) => item.id !== event.id);
    const nextRegistrations = registrations.filter((item) => item.eventId !== event.id);
    const nextCertificates = certificates.filter((item) => item.eventId !== event.id);
    setStoredEvents(nextEvents);
    setStoredRegistrations(nextRegistrations);
    setStoredCertificates(nextCertificates);
    router.push("/dashboard/faculty");
  };

  if (!isReady) {
    return (
      <main className="flex-1 text-text-primary overflow-auto hidden-scrollbar">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-8">
            <p className="font-tech text-xs uppercase tracking-[0.14em] text-neon-cyan">Loading event...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="flex-1 text-text-primary overflow-auto hidden-scrollbar">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-micro border border-border-subtle bg-cyber-surface/40 p-8 text-center">
            <h1 className="font-heading text-2xl text-text-primary">Event Not Found</h1>
            <button onClick={() => router.push("/dashboard/faculty")} className="mt-6 btn-primary">Back to Faculty Home</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 text-text-primary overflow-auto hidden-scrollbar">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <button
          onClick={() => router.push("/dashboard/faculty")}
          className="mb-4 font-tech text-[11px] uppercase tracking-[0.14em] text-neon-cyan"
        >
          Back to Faculty Dashboard
        </button>

        <section className="glass overflow-hidden rounded-sm">
          {event.imageUrl && (
            <div className="h-64 w-full overflow-hidden bg-cyber-bg">
              <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />
            </div>
          )}
          <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-heading text-3xl text-text-primary">{event.title}</h1>
                <p className="mt-2 font-body text-sm text-text-muted">{event.description}</p>
                <p className="mt-3 font-tech text-[11px] text-text-muted">{formatDate(event.dateTime)} - {event.venue}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    localStorage.setItem(FACULTY_TAB_KEY, "create");
                    localStorage.setItem(FACULTY_EDIT_EVENT_KEY, event.id);
                    router.push("/dashboard/faculty");
                  }}
                  className="btn-secondary"
                >
                  Edit Event
                </button>
                <button onClick={deleteEvent} className="btn-danger">Delete Event</button>
              </div>
            </div>
          </div>
        </section>

        <section className="glass mt-6 rounded-sm p-6">
          <h2 className="font-heading text-2xl text-text-primary">Registered Students</h2>
          <div className="mt-4 space-y-3">
            {eventRegistrations.length === 0 ? (
              <p className="font-body text-sm text-text-muted">No students registered yet.</p>
            ) : (
              eventRegistrations.map((registration) => {
                const certId = `cert-${registration.eventId}-${registration.studentEmail}`;
                const hasCertificate = certificates.some((item) => item.id === certId);
                return (
                  <article key={`${registration.eventId}-${registration.studentEmail}`} className="rounded-micro border border-border-subtle bg-cyber-surface-light/40 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-body font-semibold text-text-primary">{registration.studentName}</p>
                        <p className="mt-1 font-tech text-[11px] text-text-muted">{registration.studentEmail}</p>
                        <p className="mt-1 font-tech text-[11px] uppercase tracking-[0.14em] text-neon-cyan">Status: {registration.status}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => markAttendance(registration)}
                          disabled={registration.status === "attended"}
                          className="btn-secondary disabled:opacity-50"
                        >
                          {registration.status === "attended" ? "Attended" : "Mark Attended"}
                        </button>
                        <button
                          onClick={() => assignCertificate(registration)}
                          disabled={registration.status !== "attended" || hasCertificate}
                          className="btn-primary disabled:opacity-50"
                        >
                          {hasCertificate ? "Certificate Assigned" : "Assign Certificate"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
