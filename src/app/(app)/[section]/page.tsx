import { notFound } from "next/navigation";
import { AskHermesButton, Breadcrumb, EmptyState } from "@/components/ui";
import type { IllustrationName } from "@/components/illustrations-data";

/*
 * Placeholder for screens that arrive in later stages. A dynamic route:
 * /deals, /meetings and so on all render this file with a different
 * `section`, until each gets its own folder (a real folder wins over [section]).
 */
const sections: Record<string, { title: string; illustration: IllustrationName; text: string }> = {
  hermes: { title: "Hermes", illustration: "agents", text: "Chat with Hermes about your clients, deals and inbox." },
  "daily-brief": { title: "Daily Brief", illustration: "meetings", text: "Your morning report: approvals, clients to watch and what Hermes did overnight." },
  notifications: { title: "Notifications", illustration: "notifications", text: "Approvals, mentions and Hermes updates in one inbox." },
  meetings: { title: "Meetings", illustration: "meetings", text: "Prep notes before each call and action items after." },
  contacts: { title: "Contacts", illustration: "contacts", text: "Everyone you work with, and how warm each relationship is." },
  deals: { title: "Deals", illustration: "deals", text: "Your pipeline as a board, with Hermes suggesting the next step." },
  agents: { title: "Agents", illustration: "agents", text: "Agents that run on a trigger and ask before they act." },
  knowledge: { title: "Knowledge", illustration: "knowledge", text: "What Hermes knows about your agency and where it learned it." },
  skills: { title: "Skills", illustration: "knowledge", text: "Reusable instructions Hermes can follow." },
  workflows: { title: "Workflows", illustration: "workflows", text: "Automations built from triggers, Hermes steps and approvals." },
  settings: { title: "Settings", illustration: "accounts", text: "Profile, appearance, members, connections and permissions." },
  "whats-new": { title: "What’s new", illustration: "notifications", text: "Product updates." },
  help: { title: "Help", illustration: "knowledge", text: "Guides and support." },
};

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

export async function generateMetadata({ params }: PageProps<"/[section]">) {
  const { section } = await params;
  return { title: `${sections[section]?.title ?? "Hermes"} · Hermes` };
}

export default async function SectionPage({ params }: PageProps<"/[section]">) {
  const { section } = await params;
  const s = sections[section];
  if (!s) notFound();
  return (
    <>
      <div className="header-bar">
        <Breadcrumb current={s.title} />
        <AskHermesButton />
      </div>
      <EmptyState illustration={s.illustration} title={`${s.title} is on its way`} description={`${s.text} This screen is built in a later stage.`} />
    </>
  );
}
