"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { EventItem, EventRegistration, StudentProfile, CertificateItem } from "@/lib/dashboard-data";
import { StudentNavbar } from "@/components/StudentNavbar";
import {
  ensureDashboardStoreInitialized,
  getStoredCertificates,
  getStoredCertificateDownloads,
  getStoredEvents,
  getStoredRegistrations,
  getStoredStudentProfile,
  markCertificateDownloaded,
  isCertificateDownloaded,
  setStoredCertificates,
  setStoredStudentProfile,
  subscribeDashboardSync,
} from "@/lib/dashboard-store";

function formatDate(dateTime: string) {
  return new Date(dateTime).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

export default function HistoryPage() {
  const router = useRouter();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [certificateDownloads, setCertificateDownloads] = useState<Record<string, string>>({});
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
      setEvents(getStoredEvents());
      setRegistrations(getStoredRegistrations());
      setCertificates(getStoredCertificates());
      setCertificateDownloads(getStoredCertificateDownloads());
      setProfile(getStoredStudentProfile());
    };

    void sync();
    return subscribeDashboardSync(() => {
      void sync();
    });
  }, []);

  const handleProfileUpdate = (nextProfile: StudentProfile) => {
    setProfile(nextProfile);
    setStoredStudentProfile(nextProfile);
  };

  const myRegistrations = useMemo(
    () => registrations.filter((entry) => entry.studentEmail === profile.email),
    [profile.email, registrations]
  );

  const attended = useMemo(
    () => myRegistrations.filter((entry) => entry.status === "attended"),
    [myRegistrations]
  );

  const registered = useMemo(
    () => myRegistrations.filter((entry) => entry.status === "registered"),
    [myRegistrations]
  );

  const attendedEvents = useMemo(
    () => events.filter((event) => attended.some((a) => a.eventId === event.id)),
    [attended, events]
  );

  const registeredEvents = useMemo(
    () => events.filter((event) => registered.some((r) => r.eventId === event.id)),
    [events, registered]
  );

  const myCertificates = useMemo(
    () => certificates.filter((certificate) => certificate.issuedTo === profile.email),
    [certificates, profile.email]
  );

  const downloadCertificate = (certificate: CertificateItem) => {
    if (isCertificateDownloaded(certificate.id, profile.email)) {
      return;
    }

    const enteredName = window.prompt("Enter the name to print on your certificate", certificate.recipientName ?? profile.name);
    if (!enteredName) return;

    const recipientName = enteredName.trim();
    if (!recipientName) return;

    const updatedCertificates = certificates.map((item) =>
      item.id === certificate.id ? { ...item, recipientName } : item
    );
    setCertificates(updatedCertificates);
    setStoredCertificates(updatedCertificates);

    if (certificate.fileUrl) {
      const anchor = document.createElement("a");
      anchor.href = certificate.fileUrl;
      anchor.download = `${certificate.eventTitle.replaceAll(" ", "-").toLowerCase()}-${recipientName.replaceAll(" ", "-").toLowerCase()}-certificate`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } else {
      const content = `CampusConnect Certificate\nEvent: ${certificate.eventTitle}\nIssued To: ${profile.email}\nRecipient Name: ${recipientName}`;
      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${certificate.eventTitle.replaceAll(" ", "-").toLowerCase()}-${recipientName.replaceAll(" ", "-").toLowerCase()}-certificate.txt`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    }

    markCertificateDownloaded(certificate.id, profile.email);
    setCertificateDownloads(getStoredCertificateDownloads());
  };

  return (
    <>
      <StudentNavbar profile={profile} onProfileUpdate={handleProfileUpdate} />
      <main className="flex-1 text-text-primary overflow-auto hidden-scrollbar">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <header className="mb-8 border-b border-border-subtle pb-6">
            <button
              onClick={() => router.push("/dashboard/student")}
              className="mb-4 font-tech text-[11px] uppercase tracking-[0.14em] text-neon-cyan"
            >
              Back to Dashboard
            </button>
            <h1 className="font-heading text-4xl text-text-primary">Participation History</h1>
            <p className="mt-3 font-body text-sm text-text-muted">Attendance is verified only by faculty coordinators after each event.</p>
          </header>

          <section className="mb-8 grid gap-4 sm:grid-cols-3">
            <article className="glass rounded-sm p-6">
              <p className="font-tech text-[11px] uppercase tracking-[0.14em] text-text-muted">Registered Events</p>
              <p className="mt-3 font-heading text-4xl text-text-primary">{registered.length}</p>
            </article>
            <article className="glass rounded-sm p-6">
              <p className="font-tech text-[11px] uppercase tracking-[0.14em] text-text-muted">Attended Events</p>
              <p className="mt-3 font-heading text-4xl text-text-primary">{attended.length}</p>
            </article>
            <article className="glass rounded-sm p-6">
              <p className="font-tech text-[11px] uppercase tracking-[0.14em] text-text-muted">Certificates Received</p>
              <p className="mt-3 font-heading text-4xl text-text-primary">{myCertificates.length}</p>
            </article>
          </section>

          <section className="glass mb-8 space-y-3 rounded-sm p-6">
            <h2 className="font-heading text-2xl text-text-primary">Upcoming Registrations</h2>
            {registeredEvents.length === 0 ? (
              <p className="font-body text-sm text-text-muted">No active registrations.</p>
            ) : (
              registeredEvents.map((event) => (
                <article key={event.id} className="rounded-micro border border-border-subtle bg-cyber-surface-light/40 p-4">
                  <h3 className="font-heading text-lg text-text-primary">{event.title}</h3>
                  <p className="mt-2 font-tech text-[11px] text-text-muted">{formatDate(event.dateTime)} - {event.venue}</p>
                  <p className="mt-1 font-tech text-[11px] uppercase tracking-[0.14em] text-neon-cyan">{event.department}</p>
                </article>
              ))
            )}
          </section>

          <section className="glass mb-8 space-y-3 rounded-sm p-6">
            <h2 className="font-heading text-2xl text-text-primary">Attended Events</h2>
            {attendedEvents.length === 0 ? (
              <p className="font-body text-sm text-text-muted">No attended events yet.</p>
            ) : (
              attendedEvents.map((event) => (
                <article key={event.id} className="rounded-micro border border-border-subtle bg-cyber-surface-light/40 p-4">
                  <h3 className="font-heading text-lg text-text-primary">{event.title}</h3>
                  <p className="mt-2 font-tech text-[11px] text-text-muted">{formatDate(event.dateTime)} - {event.venue}</p>
                </article>
              ))
            )}
          </section>

          <section className="glass space-y-3 rounded-sm p-6">
            <h2 className="font-heading text-2xl text-text-primary">Certificates</h2>
            {myCertificates.length === 0 ? (
              <p className="font-body text-sm text-text-muted">No certificates issued yet.</p>
            ) : (
              myCertificates.map((certificate) => (
                <div key={certificate.id} className="flex flex-col gap-3 rounded-micro border border-border-subtle bg-cyber-surface-light/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-body font-semibold text-text-primary">{certificate.eventTitle}</p>
                    <p className="mt-1 font-tech text-[11px] text-text-muted">Issued to: {certificate.issuedTo}</p>
                    {certificate.recipientName && (
                      <p className="mt-1 font-tech text-[11px] text-neon-cyan">Name on certificate: {certificate.recipientName}</p>
                    )}
                  </div>
                  <button
                    onClick={() => downloadCertificate(certificate)}
                    disabled={Boolean(certificateDownloads[`${certificate.id}::${profile.email}`])}
                    className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {certificateDownloads[`${certificate.id}::${profile.email}`] ? "Already Downloaded" : "Download Certificate"}
                  </button>
                </div>
              ))
            )}
          </section>
        </div>
      </main>
    </>
  );
}


