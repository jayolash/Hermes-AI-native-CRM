import type { Metadata } from "next";
import { DailyBrief } from "./DailyBrief";

export const metadata: Metadata = { title: "Daily Brief · Hermes" };

export default function DailyBriefPage() {
  return <DailyBrief />;
}
