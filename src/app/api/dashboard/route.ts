import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type {
  AnnouncementItem,
  CertificateItem,
  EventItem,
  EventRegistration,
  FacultyProfile,
  StudentProfile,
} from "@/lib/dashboard-data";
import { getSql } from "@/lib/db";

export const runtime = "nodejs";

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

async function ensureSchema() {
  const sql = getSql();
  await sql`CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    date_time TIMESTAMPTZ NOT NULL,
    venue TEXT NOT NULL,
    event_type TEXT NOT NULL,
    institution TEXT NOT NULL,
    department TEXT NOT NULL,
    target_audience TEXT,
    target_department TEXT,
    tags TEXT[] NOT NULL DEFAULT '{}',
    image_url TEXT,
    certificate_template_url TEXT,
    status TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS registrations (
    event_id TEXT NOT NULL,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    status TEXT NOT NULL,
    PRIMARY KEY (event_id, student_email)
  )`;

  await sql`CREATE TABLE IF NOT EXISTS certificates (
    id TEXT PRIMARY KEY,
    event_id TEXT,
    event_title TEXT NOT NULL,
    issued_to TEXT NOT NULL,
    recipient_name TEXT,
    file_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS certificate_downloads (
    certificate_id TEXT NOT NULL,
    student_email TEXT NOT NULL,
    downloaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (certificate_id, student_email)
  )`;

  await sql`CREATE TABLE IF NOT EXISTS announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS student_profiles (
    email TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    year TEXT NOT NULL,
    branch TEXT NOT NULL,
    roll_number TEXT NOT NULL,
    institution TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS faculty_profiles (
    email TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    department TEXT NOT NULL,
    institution TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS saved_events (
    student_email TEXT NOT NULL,
    event_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (student_email, event_id)
  )`;
}

function getEmailPrefix(email: string) {
  return email.split("@")[0]?.replace(/[._-]+/g, " ") || "user";
}

function titleCase(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function defaultStudentProfile(email: string): StudentProfile {
  const fallbackName = titleCase(getEmailPrefix(email));
  return {
    name: fallbackName,
    email,
    year: "1st",
    branch: "",
    rollNumber: "",
    institution: "E&T",
    mobileNumber: "",
  };
}

function defaultFacultyProfile(email: string): FacultyProfile {
  const fallbackName = titleCase(getEmailPrefix(email));
  return {
    name: fallbackName,
    email,
    mobile: "",
    department: "",
    institution: "E&T",
  };
}

function mapEventRow(row: Record<string, unknown>): EventItem {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    dateTime: new Date(String(row.date_time)).toISOString(),
    venue: String(row.venue),
    eventType: String(row.event_type) as EventItem["eventType"],
    institution: String(row.institution) as EventItem["institution"],
    department: String(row.department),
    targetAudience: (row.target_audience ? String(row.target_audience) : undefined) as EventItem["targetAudience"],
    targetDepartment: row.target_department ? String(row.target_department) : undefined,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    certificateTemplateUrl: row.certificate_template_url ? String(row.certificate_template_url) : undefined,
    status: String(row.status) as EventItem["status"],
  };
}

async function readBootstrap(email: string): Promise<BootstrapPayload> {
  const sql = getSql();
  const [eventRows, registrationRows, certificateRows, announcementRows, savedRows, downloadRows, studentRows, facultyRows] =
    await Promise.all([
      sql`SELECT * FROM events ORDER BY date_time DESC`,
      sql`SELECT * FROM registrations`,
      sql`SELECT * FROM certificates ORDER BY created_at DESC`,
      sql`SELECT * FROM announcements ORDER BY start_date DESC`,
      sql`SELECT event_id FROM saved_events WHERE student_email = ${email}`,
      sql`SELECT certificate_id, student_email, downloaded_at FROM certificate_downloads WHERE student_email = ${email}`,
      sql`SELECT * FROM student_profiles WHERE email = ${email} LIMIT 1`,
      sql`SELECT * FROM faculty_profiles WHERE email = ${email} LIMIT 1`,
    ]);

  const studentRow = studentRows[0] as Record<string, unknown> | undefined;
  const facultyRow = facultyRows[0] as Record<string, unknown> | undefined;

  return {
    events: eventRows.map(mapEventRow),
    registrations: registrationRows.map((row) => ({
      eventId: String((row as Record<string, unknown>).event_id),
      studentName: String((row as Record<string, unknown>).student_name),
      studentEmail: String((row as Record<string, unknown>).student_email),
      status: String((row as Record<string, unknown>).status) as EventRegistration["status"],
    })),
    certificates: certificateRows.map((row) => ({
      id: String((row as Record<string, unknown>).id),
      eventId: (row as Record<string, unknown>).event_id ? String((row as Record<string, unknown>).event_id) : undefined,
      eventTitle: String((row as Record<string, unknown>).event_title),
      issuedTo: String((row as Record<string, unknown>).issued_to),
      recipientName: (row as Record<string, unknown>).recipient_name ? String((row as Record<string, unknown>).recipient_name) : undefined,
      fileUrl: (row as Record<string, unknown>).file_url ? String((row as Record<string, unknown>).file_url) : undefined,
    })),
    announcements: announcementRows.map((row) => ({
      id: String((row as Record<string, unknown>).id),
      title: String((row as Record<string, unknown>).title),
      message: String((row as Record<string, unknown>).message),
      type: String((row as Record<string, unknown>).type) as AnnouncementItem["type"],
      startDate: new Date(String((row as Record<string, unknown>).start_date)).toISOString(),
      endDate: new Date(String((row as Record<string, unknown>).end_date)).toISOString(),
      createdBy: String((row as Record<string, unknown>).created_by),
      createdAt: new Date(String((row as Record<string, unknown>).created_at)).toISOString(),
    })),
    savedEventIds: savedRows.map((row) => String((row as Record<string, unknown>).event_id)),
    certificateDownloads: downloadRows.reduce<Record<string, string>>((acc, row) => {
      const certificateId = String((row as Record<string, unknown>).certificate_id);
      const studentEmail = String((row as Record<string, unknown>).student_email);
      const downloadedAt = new Date(String((row as Record<string, unknown>).downloaded_at)).toISOString();
      acc[`${certificateId}::${studentEmail}`] = downloadedAt;
      return acc;
    }, {}),
    studentProfile: studentRow
      ? {
          email: String(studentRow.email),
          name: String(studentRow.name),
          year: String(studentRow.year) as StudentProfile["year"],
          branch: String(studentRow.branch),
          rollNumber: String(studentRow.roll_number),
          institution: String(studentRow.institution) as StudentProfile["institution"],
          mobileNumber: String(studentRow.mobile_number),
        }
      : defaultStudentProfile(email),
    facultyProfile: facultyRow
      ? {
          email: String(facultyRow.email),
          name: String(facultyRow.name),
          mobile: String(facultyRow.mobile),
          department: String(facultyRow.department),
          institution: String(facultyRow.institution) as FacultyProfile["institution"],
        }
      : defaultFacultyProfile(email),
  };
}

async function replaceEvents(events: EventItem[]) {
  const sql = getSql();
  await sql`DELETE FROM events`;
  for (const event of events) {
    await sql`
      INSERT INTO events (
        id, title, description, date_time, venue, event_type, institution, department,
        target_audience, target_department, tags, image_url, certificate_template_url, status, updated_at
      ) VALUES (
        ${event.id}, ${event.title}, ${event.description}, ${event.dateTime}, ${event.venue},
        ${event.eventType}, ${event.institution}, ${event.department}, ${event.targetAudience ?? null},
        ${event.targetDepartment ?? null}, ${event.tags}, ${event.imageUrl ?? null},
        ${event.certificateTemplateUrl ?? null}, ${event.status}, NOW()
      )
    `;
  }
}

async function replaceRegistrations(registrations: EventRegistration[]) {
  const sql = getSql();
  await sql`DELETE FROM registrations`;
  for (const registration of registrations) {
    await sql`
      INSERT INTO registrations (event_id, student_name, student_email, status)
      VALUES (${registration.eventId}, ${registration.studentName}, ${registration.studentEmail}, ${registration.status})
    `;
  }
}

async function replaceCertificates(certificates: CertificateItem[]) {
  const sql = getSql();
  await sql`DELETE FROM certificates`;
  for (const certificate of certificates) {
    await sql`
      INSERT INTO certificates (id, event_id, event_title, issued_to, recipient_name, file_url)
      VALUES (
        ${certificate.id}, ${certificate.eventId ?? null}, ${certificate.eventTitle}, ${certificate.issuedTo},
        ${certificate.recipientName ?? null}, ${certificate.fileUrl ?? null}
      )
    `;
  }
}

async function replaceAnnouncements(announcements: AnnouncementItem[]) {
  const sql = getSql();
  await sql`DELETE FROM announcements`;
  for (const announcement of announcements) {
    await sql`
      INSERT INTO announcements (id, title, message, type, start_date, end_date, created_by, created_at)
      VALUES (
        ${announcement.id}, ${announcement.title}, ${announcement.message}, ${announcement.type},
        ${announcement.startDate}, ${announcement.endDate}, ${announcement.createdBy}, ${announcement.createdAt}
      )
    `;
  }
}

export async function GET() {
  try {
    await ensureSchema();
    const cookieStore = await cookies();
    const email = cookieStore.get("cc_email")?.value?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }

    const payload = await readBootstrap(email);
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureSchema();
    const cookieStore = await cookies();
    const email = cookieStore.get("cc_email")?.value?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }

    const body = (await request.json()) as {
      action?: string;
      events?: EventItem[];
      registrations?: EventRegistration[];
      certificates?: CertificateItem[];
      announcements?: AnnouncementItem[];
      studentProfile?: StudentProfile;
      facultyProfile?: FacultyProfile;
      eventId?: string;
      certificateId?: string;
      studentEmail?: string;
    };

    switch (body.action) {
      case "setEvents": {
        await replaceEvents(body.events ?? []);
        break;
      }
      case "setRegistrations": {
        await replaceRegistrations(body.registrations ?? []);
        break;
      }
      case "setCertificates": {
        await replaceCertificates(body.certificates ?? []);
        break;
      }
      case "setAnnouncements": {
        await replaceAnnouncements(body.announcements ?? []);
        break;
      }
      case "setStudentProfile": {
        const sql = getSql();
        const profile = body.studentProfile;
        if (!profile) {
          return NextResponse.json({ error: "studentProfile is required" }, { status: 400 });
        }
        await sql`
          INSERT INTO student_profiles (email, name, year, branch, roll_number, institution, mobile_number, updated_at)
          VALUES (
            ${profile.email.trim().toLowerCase()}, ${profile.name}, ${profile.year}, ${profile.branch},
            ${profile.rollNumber}, ${profile.institution}, ${profile.mobileNumber}, NOW()
          )
          ON CONFLICT (email) DO UPDATE SET
            name = EXCLUDED.name,
            year = EXCLUDED.year,
            branch = EXCLUDED.branch,
            roll_number = EXCLUDED.roll_number,
            institution = EXCLUDED.institution,
            mobile_number = EXCLUDED.mobile_number,
            updated_at = NOW()
        `;
        break;
      }
      case "setFacultyProfile": {
        const sql = getSql();
        const profile = body.facultyProfile;
        if (!profile) {
          return NextResponse.json({ error: "facultyProfile is required" }, { status: 400 });
        }
        await sql`
          INSERT INTO faculty_profiles (email, name, mobile, department, institution, updated_at)
          VALUES (${profile.email.trim().toLowerCase()}, ${profile.name}, ${profile.mobile}, ${profile.department}, ${profile.institution}, NOW())
          ON CONFLICT (email) DO UPDATE SET
            name = EXCLUDED.name,
            mobile = EXCLUDED.mobile,
            department = EXCLUDED.department,
            institution = EXCLUDED.institution,
            updated_at = NOW()
        `;
        break;
      }
      case "addSavedEvent": {
        const sql = getSql();
        if (!body.eventId) {
          return NextResponse.json({ error: "eventId is required" }, { status: 400 });
        }
        await sql`
          INSERT INTO saved_events (student_email, event_id)
          VALUES (${email}, ${body.eventId})
          ON CONFLICT (student_email, event_id) DO NOTHING
        `;
        break;
      }
      case "removeSavedEvent": {
        const sql = getSql();
        if (!body.eventId) {
          return NextResponse.json({ error: "eventId is required" }, { status: 400 });
        }
        await sql`DELETE FROM saved_events WHERE student_email = ${email} AND event_id = ${body.eventId}`;
        break;
      }
      case "markCertificateDownloaded": {
        const sql = getSql();
        if (!body.certificateId) {
          return NextResponse.json({ error: "certificateId is required" }, { status: 400 });
        }
        const targetEmail = body.studentEmail?.trim().toLowerCase() || email;
        await sql`
          INSERT INTO certificate_downloads (certificate_id, student_email, downloaded_at)
          VALUES (${body.certificateId}, ${targetEmail}, NOW())
          ON CONFLICT (certificate_id, student_email) DO UPDATE SET downloaded_at = NOW()
        `;
        break;
      }
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    const payload = await readBootstrap(email);
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
