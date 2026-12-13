"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Role = "student" | "faculty";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (!trimmedName || !normalizedEmail || !password.trim()) {
      setError("Name, email, and password are required.");
      setIsLoading(false);
      return;
    }

    if (!normalizedEmail.endsWith("@srmist.edu.in")) {
      setError("Use a valid college email ending with @srmist.edu.in.");
      setIsLoading(false);
      return;
    }

    document.cookie = `cc_email=${encodeURIComponent(normalizedEmail)}; path=/; max-age=604800; samesite=lax`;
    document.cookie = `cc_role=${role}; path=/; max-age=604800; samesite=lax`;

    try {
      if (role === "student") {
        await fetch("/api/dashboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "setStudentProfile",
            studentProfile: {
              name: trimmedName,
              email: normalizedEmail,
              year: "1st",
              branch: "",
              rollNumber: "",
              institution: "E&T",
              mobileNumber: "",
            },
          }),
        });
      } else {
        await fetch("/api/dashboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "setFacultyProfile",
            facultyProfile: {
              name: trimmedName,
              email: normalizedEmail,
              mobile: "",
              department: "",
              institution: "E&T",
            },
          }),
        });
      }
    } catch {
      // Keep navigation behavior deterministic even if profile bootstrap call fails.
    }

    setIsLoading(false);
    router.push(`/dashboard/${role}`);
  };

  return (
    <main className="relative flex-1 flex flex-col bg-cyber-bg text-text-primary overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
      <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white/10 z-0 -translate-x-1/2" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-neon-cyan/10 via-cyber-bg/5 to-transparent blur-3xl z-0" />

      <section className="relative mx-auto flex flex-1 w-full max-w-md flex-col items-center justify-center px-4 py-12 sm:px-6 z-10 hidden-scrollbar">
        <div className="mb-8 text-center bg-cyber-bg px-4 z-10 border border-border-subtle p-4 hud-corner">
          <h1 className="font-heading text-4xl tracking-wider text-white">CAMPUS<span className="text-stroke-cyan text-transparent">CONNECT</span></h1>
          <p className="mt-2 font-tech text-xs uppercase tracking-widest text-text-muted">Create Your Account</p>
        </div>

        <form className="w-full border border-border-subtle bg-cyber-surface/80 p-8 backdrop-blur-glass relative hud-corner" onSubmit={handleSubmit}>
          <h2 className="font-heading text-2xl tracking-wider">Sign Up</h2>
          <p className="mt-1 font-body text-sm text-text-muted">Create your campus account</p>

          <div className="mt-6">
            <label className="block font-body text-xs uppercase tracking-widest text-text-muted">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              disabled={isLoading}
              className="mt-2 w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary placeholder-text-muted transition-all outline-none focus:border-neon-cyan focus:shadow-cyber-cyan disabled:opacity-60"
            />
          </div>

          <div className="mt-4">
            <label className="block font-body text-xs uppercase tracking-widest text-text-muted">College Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@srmist.edu.in"
              disabled={isLoading}
              className="mt-2 w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary placeholder-text-muted transition-all outline-none focus:border-neon-cyan focus:shadow-cyber-cyan disabled:opacity-60"
            />
          </div>

          <div className="mt-4">
            <label className="block font-body text-xs uppercase tracking-widest text-text-muted">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create password"
              disabled={isLoading}
              className="mt-2 w-full border border-border-subtle bg-cyber-bg px-4 py-3 font-body text-sm text-text-primary placeholder-text-muted transition-all outline-none focus:border-neon-cyan focus:shadow-cyber-cyan disabled:opacity-60"
            />
          </div>

          <fieldset className="mt-6 border border-border-subtle p-4">
            <legend className="px-2 font-body text-xs uppercase tracking-widest text-text-muted">Select Role</legend>
            <div className="mt-3 space-y-2">
              <label className="flex cursor-pointer items-center gap-3 rounded border border-transparent p-3 transition-all hover:border-border-subtle">
                <input type="radio" name="role" checked={role === "student"} onChange={() => setRole("student")} disabled={isLoading} className="h-4 w-4" />
                <span className="font-body text-sm">Student</span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded border border-transparent p-3 transition-all hover:border-border-subtle">
                <input type="radio" name="role" checked={role === "faculty"} onChange={() => setRole("faculty")} disabled={isLoading} className="h-4 w-4" />
                <span className="font-body text-sm">Faculty Coordinator</span>
              </label>
            </div>
          </fieldset>

          {error && (
            <div className="mt-4 rounded border border-neon-magenta bg-neon-magenta/10 p-3">
              <p className="font-body text-sm text-neon-magenta">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 w-full border border-neon-cyan bg-neon-cyan px-4 py-3 font-heading text-sm font-semibold tracking-wide text-cyber-bg transition-all duration-200 hover:shadow-cyber-cyan-lg disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 font-body text-xs text-text-muted">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-neon-cyan hover:underline">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
