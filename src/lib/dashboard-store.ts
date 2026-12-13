"use client";

import type {
  AnnouncementItem,
  CertificateItem,
  EventItem,
  EventRegistration,
  FacultyProfile,
  StudentProfile,
} from "@/lib/dashboard-data";

type BootstrapPayload = {
  events: EventItem[];
  registrations: EventRegistration[];
  certificates: CertificateItem[];
  announcements: AnnouncementItem[];
  savedEventIds: string[];
  certificateDownloads: Record<string, string>;
  studentProfile: StudentProfile;
  facultyProfile: FacultyProfile;
};

const SYNC_EVENT = "cc-dashboard-sync";

const cache: BootstrapPayload = {
  events: [],
  registrations: [],
  certificates: [],
  announcements: [],
  savedEventIds: [],
  certificateDownloads: {},
  studentProfile: {
    name: "",
    email: "",
    year: "1st",
    branch: "",
    rollNumber: "",
    institution: "E&T",
    mobileNumber: "",
  },
  facultyProfile: {
    name: "",
    email: "",
    mobile: "",
    department: "",
    institution: "E&T",
  },
};

let initialized = false;
let initializingPromise: Promise<void> | null = null;

function notifySync() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(SYNC_EVENT));
}

function applyBootstrap(payload: BootstrapPayload) {
  cache.events = payload.events;
  cache.registrations = payload.registrations;
  cache.certificates = payload.certificates;
  cache.announcements = payload.announcements;
  cache.savedEventIds = payload.savedEventIds;
  cache.certificateDownloads = payload.certificateDownloads;
  cache.studentProfile = payload.studentProfile;
  cache.facultyProfile = payload.facultyProfile;
}

async function postAction(action: string, payload: Record<string, unknown>) {
  const response = await fetch("/api/dashboard", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      window.location.href = "/sign-in";
      return;
    }
    throw new Error(`Dashboard action failed: ${action}`);
  }

  const data = (await response.json()) as BootstrapPayload;
  applyBootstrap(data);
  notifySync();
}

export async function ensureDashboardStoreInitialized() {
  if (initialized) return;
  if (initializingPromise) return initializingPromise;

  initializingPromise = (async () => {
    const response = await fetch("/api/dashboard", {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      if (response.status === 401 && typeof window !== "undefined") {
        window.location.href = "/sign-in";
        return;
      }
      throw new Error("Failed to load dashboard data");
    }

    const payload = (await response.json()) as BootstrapPayload;
    applyBootstrap(payload);
    initialized = true;
    notifySync();
  })().finally(() => {
    initializingPromise = null;
  });

  return initializingPromise;
}

export function getStoredEvents(): EventItem[] {
  return cache.events;
}

export function setStoredEvents(events: EventItem[]) {
  cache.events = events;
  notifySync();
  void postAction("setEvents", { events }).catch(() => undefined);
}

export function getStoredRegistrations(): EventRegistration[] {
  return cache.registrations;
}

export function setStoredRegistrations(registrations: EventRegistration[]) {
  cache.registrations = registrations;
  notifySync();
  void postAction("setRegistrations", { registrations }).catch(() => undefined);
}

export function getStoredCertificates(): CertificateItem[] {
  return cache.certificates;
}

export function setStoredCertificates(certificates: CertificateItem[]) {
  cache.certificates = certificates;
  notifySync();
  void postAction("setCertificates", { certificates }).catch(() => undefined);
}

export function getStoredCertificateDownloads(): Record<string, string> {
  return cache.certificateDownloads;
}

export function markCertificateDownloaded(certificateId: string, studentEmail: string) {
  cache.certificateDownloads[`${certificateId}::${studentEmail}`] = new Date().toISOString();
  notifySync();
  void postAction("markCertificateDownloaded", { certificateId, studentEmail }).catch(() => undefined);
}

export function isCertificateDownloaded(certificateId: string, studentEmail: string): boolean {
  return Boolean(cache.certificateDownloads[`${certificateId}::${studentEmail}`]);
}

export function getStoredStudentProfile(): StudentProfile {
  return cache.studentProfile;
}

export function setStoredStudentProfile(profile: StudentProfile) {
  cache.studentProfile = profile;
  notifySync();
  void postAction("setStudentProfile", { studentProfile: profile }).catch(() => undefined);
}

export function getStoredFacultyProfile(): FacultyProfile {
  return cache.facultyProfile;
}

export function setStoredFacultyProfile(profile: FacultyProfile) {
  cache.facultyProfile = profile;
  notifySync();
  void postAction("setFacultyProfile", { facultyProfile: profile }).catch(() => undefined);
}

export function getStoredAnnouncements(): AnnouncementItem[] {
  return cache.announcements;
}

export function setStoredAnnouncements(announcements: AnnouncementItem[]) {
  cache.announcements = announcements;
  notifySync();
  void postAction("setAnnouncements", { announcements }).catch(() => undefined);
}

export function getStoredSavedEvents(): string[] {
  return cache.savedEventIds;
}

export function setStoredSavedEvents(eventIds: string[]) {
  cache.savedEventIds = eventIds;
  notifySync();
}

export function addEventToSaved(eventId: string) {
  if (!cache.savedEventIds.includes(eventId)) {
    cache.savedEventIds = [...cache.savedEventIds, eventId];
    notifySync();
    void postAction("addSavedEvent", { eventId }).catch(() => undefined);
  }
}

export function removeEventFromSaved(eventId: string) {
  cache.savedEventIds = cache.savedEventIds.filter((id) => id !== eventId);
  notifySync();
  void postAction("removeSavedEvent", { eventId }).catch(() => undefined);
}

export function isEventSaved(eventId: string): boolean {
  return cache.savedEventIds.includes(eventId);
}

export function subscribeDashboardSync(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(SYNC_EVENT, callback);
  return () => window.removeEventListener(SYNC_EVENT, callback);
}
