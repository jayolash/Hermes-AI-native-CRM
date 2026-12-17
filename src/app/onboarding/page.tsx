import type { Metadata } from "next";
import { Onboarding } from "./Onboarding";

export const metadata: Metadata = { title: "Get started · Hermes" };

// Outside the (app) group, so there is no side nav (design.md 12.6).
export default function OnboardingPage() {
  return <Onboarding />;
}
