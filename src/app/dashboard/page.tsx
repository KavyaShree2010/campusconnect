import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardEntryPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get("cc_role")?.value;

  if (role === "student") {
    redirect("/dashboard/student");
  }

  if (role === "faculty") {
    redirect("/dashboard/faculty");
  }

  redirect("/sign-in");
}
