import { redirect } from "next/navigation";
import { requireUser } from "@/lib/current-user";
import { OnboardingWizard } from "@/components/onboarding/wizard";

export default async function OnboardingPage() {
  const user = await requireUser();
  if (user.onboardingComplete && user.startDate) redirect("/home");
  return <OnboardingWizard />;
}
