// Plain data module: server pages and client components can both import it.
// Icons follow Figma S01/S07. "notification-circle", "appearance" and "lock"
// are Figma exports in public/icons (not in the free HugeIcons set).
import { Building03Icon, CreditCardIcon, GlobeIcon, SparklesIcon, UserGroupIcon } from "@hugeicons/core-free-icons";

export const settingsTabs = [
  { group: "Account", items: [
    { slug: "profile", label: "Profile", icon: UserGroupIcon, sub: "How you appear to your team and how Hermes writes as you." },
    { slug: "notifications", label: "Notifications", icon: "notification-circle", sub: "What Hermes tells you about, and where." },
    { slug: "appearance", label: "Appearance", icon: "appearance", sub: "Choose light, dark, or match your computer." },
    { slug: "security", label: "Security", icon: "lock", sub: "Keep your account safe and see where you are signed in." },
  ] },
  { group: "Workspace", items: [
    { slug: "general", label: "General", icon: Building03Icon, sub: "Workspace name, address and defaults." },
    { slug: "members", label: "Members", icon: UserGroupIcon, sub: "People in Acme and what they can do." },
    { slug: "connections", label: "Connections", icon: GlobeIcon, sub: "Where Hermes reads from and what it may do there." },
    { slug: "hermes", label: "Hermes and permissions", icon: SparklesIcon, sub: "Decide how much Hermes does without asking. Agents can be stricter, never looser." },
    { slug: "billing", label: "Billing", icon: CreditCardIcon, sub: "Plan, usage and invoices." },
  ] },
];
