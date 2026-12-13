# 🎓 CampusConnect

A one-stop platform for college events. Students discover and register for events, track their attendance and download certificates. Faculty coordinators create events, post announcements and manage participants.

Think of it as BookMyShow for campus events, minus the payments: it's built around making events visible, easy to join and properly tracked.

---

## 💡 The problem

- Event information is scattered across groups and notice boards, so students miss events
- Attendance isn't tracked reliably
- Participation certificates are handed out manually and often get lost

CampusConnect brings the whole flow into one place: **discover → register → attend → get certificate**.

---

## ✨ Features

**For students**
- Visual event feed with filters by institution and department
- One-click registration and saved events
- Event history with attendance status, which only faculty can verify
- Certificate downloads for attended events
- Campus announcements banner and profile page

**For faculty coordinators**
- Create and manage events
- View registrations for each event and mark students as attended
- Issue certificates, but only to students marked as attended
- Post announcements
- Faculty profile and dashboard

**Platform**
- Role-based access (student / faculty), with route protection in `middleware.ts`
- Data stored in **Neon serverless Postgres**: events, registrations, certificates, certificate downloads, announcements, profiles and saved events
- Built to deploy on **Vercel**

---

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | Neon serverless Postgres (`@neondatabase/serverless`) |
| Hosting | Vercel |

---

## 📁 Project structure

```
campusconnect/
├── src/
│   ├── app/
│   │   ├── sign-in/, sign-up/          # auth pages
│   │   ├── dashboard/student/          # feed, event details, history
│   │   ├── dashboard/faculty/          # event management, attendance
│   │   └── api/dashboard/route.ts      # API: reads and writes all dashboard data
│   ├── components/                     # sidebars, navbar, filters, profiles, announcements
│   └── lib/                            # database client and data store
├── middleware.ts                       # role-based route protection
└── docs/                               # product, features, database, API, UI/UX docs
```

---

## 🚀 Running locally

Requires **Node.js 20+** and a free [Neon](https://neon.tech) Postgres database.

```bash
npm install
cp .env.example .env.local      # then add your Neon connection string
npm run dev
```

Open `http://localhost:3000`. Database tables are created automatically on first run.

---

## 📄 Docs

The [`docs`](docs) folder has the full product spec: goals, user roles, features (events, registration, attendance, certificates, announcements), database schema, API notes, business rules and the design system.
