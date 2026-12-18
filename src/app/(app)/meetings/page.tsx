import type { Metadata } from "next";
import { MeetingsList } from "./MeetingsList";

export const metadata: Metadata = { title: "Meetings · Hermes" };

// M01: a page title with Upcoming / Past, then meetings grouped by day.
export default function MeetingsPage() {
  return <MeetingsList />;
}
