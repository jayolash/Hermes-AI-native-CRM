"use client";

/*
 * Side nav (design.md 6.3). Groups in order: Hermes, Daily Brief,
 * Notifications, Meetings, then Records, then Build; Settings, What's new
 * and Help are pinned to the bottom.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconSvgElement } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Building03Icon,
  Calendar03Icon,
  Clock01Icon,
  Book02Icon,
  HelpCircleIcon,
  Megaphone01Icon,
  Moon02Icon,
  Notification01Icon,
  Setting07Icon,
  SidebarLeftIcon,
  SparklesIcon,
  Sun03Icon,
  UserGroupIcon,
  DashboardSquare01Icon,
  Layers01Icon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons";
import { HermesLogo, Icon, NewBadge, WorkspaceLogo } from "./ui";
import { useTheme } from "@/lib/theme";

type Item = {
  href: string;
  label: string;
  icon?: IconSvgElement;
  hermes?: boolean;
  count?: number;
  badge?: boolean;
  dot?: boolean;
};

const top: Item[] = [
  { href: "/hermes", label: "Hermes", hermes: true },
  { href: "/daily-brief", label: "Daily Brief", icon: Clock01Icon },
  { href: "/notifications", label: "Notifications", icon: Notification01Icon, count: 3 },
  { href: "/meetings", label: "Meetings", icon: Calendar03Icon },
];
const records: Item[] = [
  { href: "/accounts", label: "Accounts", icon: Building03Icon },
  { href: "/contacts", label: "Contacts", icon: UserGroupIcon },
  { href: "/deals", label: "Deals", icon: DashboardSquare01Icon },
];
const build: Item[] = [
  { href: "/agents", label: "Agents", icon: SparklesIcon },
  { href: "/knowledge", label: "Knowledge", icon: Book02Icon },
  { href: "/skills", label: "Skills", icon: Layers01Icon },
  { href: "/workflows", label: "Workflows", icon: WorkflowSquare03Icon, badge: true },
];
const bottom: Item[] = [
  { href: "/settings", label: "Settings", icon: Setting07Icon, dot: true },
  { href: "/whats-new", label: "What’s new", icon: Megaphone01Icon },
  { href: "/help", label: "Help", icon: HelpCircleIcon },
];

function NavItem({ item, active }: { item: Item; active: boolean }) {
  return (
    <Link href={item.href} className="nav-item" aria-current={active ? "page" : undefined}>
      <span className="nav-icon">
        {item.hermes ? <HermesLogo size={14} /> : item.icon && <Icon icon={item.icon} />}
        {item.dot && <span className="nav-dot" />}
      </span>
      <span className="nav-label">{item.label}</span>
      {item.count !== undefined && <span className="nav-count">{item.count}</span>}
      {item.badge && <NewBadge />}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const list = (items: Item[]) => (
    <ul className="nav-list">
      {items.map((i) => (
        <li key={i.href}>
          <NavItem item={i} active={isActive(i.href)} />
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="sidenav">
      <div>
        <div className="sidenav-top">
          <button className="workspace t-label">
            <WorkspaceLogo />
            Acme Inc.
            <Icon icon={ArrowDown01Icon} />
          </button>
          <div style={{ display: "flex", gap: 2 }}>
            <button
              className="icon-btn icon-btn-sm"
              onClick={toggle}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              <Icon icon={theme === "dark" ? Sun03Icon : Moon02Icon} size={16} />
            </button>
            <button className="icon-btn icon-btn-sm" aria-label="Collapse sidebar">
              <Icon icon={SidebarLeftIcon} size={16} />
            </button>
          </div>
        </div>
        <div className="nav-groups">
          {list(top)}
          <div className="nav-group">
            <span className="t-overline">Records</span>
            {list(records)}
          </div>
          <div className="nav-group">
            <span className="t-overline">Build</span>
            {list(build)}
          </div>
        </div>
      </div>
      {list(bottom)}
    </aside>
  );
}
