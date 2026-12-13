export type EventItem = {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  venue: string;
  eventType: "technical" | "non-technical";
  institution: "E&T" | "S&H" | "Dental";
  department: string;
  targetAudience?: "all" | "institution" | "department";
  targetDepartment?: string;
  tags: string[];
  imageUrl?: string;
  certificateTemplateUrl?: string;
  status: "published" | "completed";
};

export type RegistrationItem = {
  eventId: string;
  eventTitle: string;
  status: "registered" | "attended";
};

export type CertificateItem = {
  id: string;
  eventId?: string;
  eventTitle: string;
  issuedTo: string;
  recipientName?: string;
  fileUrl?: string;
};

export type EventRegistration = {
  eventId: string;
  studentName: string;
  studentEmail: string;
  status: "registered" | "attended";
};

export type FacultyProfile = {
  name: string;
  email: string;
  mobile: string;
  department: string;
  institution: "E&T" | "S&H" | "Dental";
};

export type StudentProfile = {
  name: string;
  email: string;
  year: "1st" | "2nd" | "3rd" | "4th";
  branch: string;
  rollNumber: string;
  institution: "E&T" | "S&H" | "Dental";
  mobileNumber: string;
};

export type AnnouncementItem = {
  id: string;
  title: string;
  message: string;
  type: "exam" | "holiday" | "general";
  startDate: string;
  endDate: string;
  createdBy: string;
  createdAt: string;
};

export const institutionDepartments: Record<"E&T" | "S&H" | "Dental", string[]> = {
  "E&T": [
    "CSE",
    "ECE",
    "EEE",
    "Mechanical",
    "Civil",
    "IT",
    "AI & DS",
    "Cyber Security",
  ],
  "S&H": [
    "Physics",
    "Chemistry",
    "Mathematics",
    "Biotechnology",
    "Microbiology",
    "Computer Applications",
  ],
  Dental: [
    "Oral Medicine",
    "Orthodontics",
    "Prosthodontics",
    "Periodontics",
    "Pedodontics",
    "Oral Surgery",
  ],
};
