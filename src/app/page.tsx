import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";

export default async function RootPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.onboardingComplete || !user.startDate) redirect("/onboarding");
  redirect("/home");
}
