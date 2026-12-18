import { Suspense } from "react";
import type { Metadata } from "next";
import { Skills } from "./Skills";

export const metadata: Metadata = { title: "Skills · Hermes" };

export default function SkillsPage() {
  // Skills reads ?empty (E08), so it sits inside Suspense with cacheComponents on.
  return (
    <Suspense>
      <Skills />
    </Suspense>
  );
}
