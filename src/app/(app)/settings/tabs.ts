// Plain data module: server pages and client components can both import it.
export const settingsTabs = [
  { group: "Account", items: [
    { slug: "profile", label: "Profile" },
    { slug: "notifications", label: "Notifications" },
    { slug: "appearance", label: "Appearance" },
  ] },
  { group: "Workspace", items: [
    { slug: "general", label: "General" },
    { slug: "members", label: "Members" },
    { slug: "connections", label: "Connections" },
    { slug: "hermes", label: "Hermes and permissions" },
    { slug: "billing", label: "Billing" },
  ] },
];
