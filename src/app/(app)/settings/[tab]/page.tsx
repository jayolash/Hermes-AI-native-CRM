import { notFound } from "next/navigation";
import { Appearance } from "../Appearance";
import { settingsTabs } from "../tabs";
import { HermesPermissions, Members, Connections, Profile, Simple } from "../panels";

const all = settingsTabs.flatMap((g) => g.items);

export function generateStaticParams() {
  return all.map((t) => ({ tab: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/settings/[tab]">) {
  const { tab } = await params;
  return { title: `${all.find((t) => t.slug === tab)?.label ?? "Settings"} · Settings · Hermes` };
}

export default async function SettingsTab({ params }: PageProps<"/settings/[tab]">) {
  const { tab } = await params;
  switch (tab) {
    case "appearance":
      return <Appearance />;
    case "profile":
      return <Profile />;
    case "members":
      return <Members />;
    case "connections":
      return <Connections />;
    case "hermes":
      return <HermesPermissions />;
    case "notifications":
      return <Simple title="Notifications" rows={[["Approvals", "When Hermes has something for you to approve"], ["Mentions", "When a teammate mentions you"], ["Daily Brief email", "A copy of your brief at 8:00"]]} />;
    case "general":
      return <Simple title="General" rows={[["Workspace name", "Acme Inc."], ["Workspace URL", "hermes.app/acme"], ["Time zone", "Europe/London"]]} />;
    case "billing":
      return <Simple title="Billing" rows={[["Plan", "Team · 8 seats"], ["Next invoice", "1 January · $320"], ["Payment method", "Managed by your workspace owner"]]} />;
    default:
      notFound();
  }
}
