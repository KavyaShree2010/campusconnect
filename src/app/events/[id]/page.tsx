import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type EventPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EventEntryPage({ params }: EventPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();
  const role = cookieStore.get("cc_role")?.value;

  if (role === "student") {
    redirect(`/dashboard/student/event/${id}`);
  }

  if (role === "faculty") {
    redirect(`/dashboard/faculty/event/${id}`);
  }

  redirect("/sign-in");
}