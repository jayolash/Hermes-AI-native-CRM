import { Suspense } from "react";
import { notFound } from "next/navigation";
import { meetings, meetingDocs } from "@/lib/data/meetings";
import { MeetingDocView } from "./MeetingDocView";

export function generateStaticParams() {
  return meetings.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: PageProps<"/meetings/[id]">) {
  const { id } = await params;
  return { title: `${meetings.find((m) => m.id === id)?.title ?? "Meeting"} · Hermes` };
}

// M02 prep / M03 notes: a document layout with a 340px rail. The id is read
// inside Suspense so every meeting link can share one prefetched shell.
export default function MeetingPage({ params }: PageProps<"/meetings/[id]">) {
  return (
    <Suspense>
      <Meeting params={params} />
    </Suspense>
  );
}

async function Meeting({ params }: { params: PageProps<"/meetings/[id]">["params"] }) {
  const { id } = await params;
  const meeting = meetings.find((m) => m.id === id);
  if (!meeting) notFound();
  const doc = meetingDocs[id] ?? {
    goal: `Move ${meeting.account} forward and agree next steps.`,
    context: ["Hermes is still gathering context from email and past notes"],
    talking: ["Status since the last call", "Open questions", "Next steps and owners"],
  };
  return <MeetingDocView meeting={meeting} doc={doc} />;
}
