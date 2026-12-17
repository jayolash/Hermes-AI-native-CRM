// Plain data module: server pages and client components can both import it.
import {
  Building03Icon,
  CreditCardIcon,
  Notification03Icon,
  PaintBoardIcon,
  Plug01Icon,
  SparklesIcon,
  UserCircleIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

export const settingsTabs = [
  { group: "Account", items: [
    { slug: "profile", label: "Profile", icon: UserCircleIcon, sub: "How you appear to your team and how Hermes writes as you." },
    { slug: "notifications", label: "Notifications", icon: Notification03Icon, sub: "What Hermes tells you about, and where." },
    { slug: "appearance", label: "Appearance", icon: PaintBoardIcon, sub: "Choose light, dark, or match your computer." },
  ] },
  { group: "Workspace", items: [
    { slug: "general", label: "General", icon: Building03Icon, sub: "Workspace name, address and defaults." },
    { slug: "members", label: "Members", icon: UserGroupIcon, sub: "People in Acme and what they can do." },
    { slug: "connections", label: "Connections", icon: Plug01Icon, sub: "Where Hermes reads from and what it may do there." },
    { slug: "hermes", label: "Hermes and permissions", icon: SparklesIcon, sub: "Decide how much Hermes does without asking. Agents can be stricter, never looser." },
    { slug: "billing", label: "Billing", icon: CreditCardIcon, sub: "Plan, usage and invoices." },
  ] },
];
