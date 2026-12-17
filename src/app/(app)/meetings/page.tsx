import type { Metadata } from "next";
import { AskHermesButton, Breadcrumb } from "@/components/ui";
import { MeetingsList } from "./MeetingsList";

export const metadata: Metadata = { title: "Meetings · Hermes" };

// M01: meetings grouped by day; a 3px bar coloured by prep status.
export default function MeetingsPage() {
  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Meetings" />
        <AskHermesButton />
      </div>
      <MeetingsList />
    </>
  );
}
