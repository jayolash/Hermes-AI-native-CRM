import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Appearance } from "../Appearance";
import { HermesPermissions } from "../HermesPermissions";
import { settingsTabs } from "../tabs";
import { Billing, Connections, General, Members, Notifications, Profile, Security } from "../panels";

const all = settingsTabs.flatMap((g) => g.items);

export function generateStaticParams() {
  return all.map((t) => ({ tab: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/settings/[tab]">) {
  const { tab } = await params;
  return { title: `${all.find((t) => t.slug === tab)?.label ?? "Settings"} · Settings · Hermes` };
}

const PANELS: Record<string, () => React.ReactNode> = {
  profile: () => <Profile />,
  notifications: () => <Notifications />,
  appearance: () => <Appearance />,
  security: () => <Security />,
  general: () => <General />,
  members: () => <Members />,
  // Connections reads ?connect=Slack (sent from Import), so it needs a Suspense boundary.
  connections: () => (
    <Suspense>
      <Connections />
    </Suspense>
  ),
  billing: () => <Billing />,
};

// The tab is read inside Suspense so every settings link shares one prefetched shell.
export default function SettingsTab({ params }: PageProps<"/settings/[tab]">) {
  return (
    <Suspense>
      <Tab params={params} />
    </Suspense>
  );
}

async function Tab({ params }: { params: PageProps<"/settings/[tab]">["params"] }) {
  const { tab } = await params;
  const meta = all.find((t) => t.slug === tab);
  if (!meta) notFound();
  // S04 has "Reset to defaults" beside its title, so it draws its own header.
  if (tab === "hermes") return <HermesPermissions title={meta.label} sub={meta.sub} />;
  return (
    <>
      <header className="settings-head">
        <h1>{meta.label}</h1>
        <p>{meta.sub}</p>
      </header>
      {PANELS[tab]()}
    </>
  );
}
