"use client";

/*
 * Side nav (design.md 6.3). Groups in order: Hermes, Daily Brief,
 * Notifications, Meetings, then Records, then Build; Settings, What's new
 * and Help are pinned to the bottom.
 */
import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { IconSvgElement } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Building03Icon,
  Calendar03Icon,
  Clock01Icon,
  Book02Icon,
  HelpCircleIcon,
  Megaphone01Icon,
  Notification01Icon,
  Setting07Icon,
  SidebarLeftIcon,
  SparklesIcon,
  UserGroupIcon,
  DashboardSquare01Icon,
  Layers01Icon,
  WorkflowSquare03Icon,
  Tick02Icon,
  UserAdd01Icon,
  Logout01Icon,
} from "@hugeicons/core-free-icons";
import { usePopover } from "./Overlay";
import { HermesLogo, Icon, NewBadge, WorkspaceLogo } from "./ui";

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
    <Link href={item.href} className="nav-item" aria-current={active ? "page" : undefined} title={item.label}>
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

function WorkspaceMenu() {
  const pop = usePopover();
  const router = useRouter();
  const go = (href: string) => () => {
    pop.setOpen(false);
    router.push(href);
  };
  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className="workspace t-label" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <WorkspaceLogo />
        <span className="nav-label">Acme Inc.</span>
        <Icon icon={ArrowDown01Icon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 34, left: 0, width: 220 }}>
          <div className="menu-label">Workspaces</div>
          <button className="menu-item" role="menuitem" onClick={() => pop.setOpen(false)}>
            <WorkspaceLogo /> <span style={{ flex: 1 }}>Acme Inc.</span> <Icon icon={Tick02Icon} />
          </button>
          <div className="menu-divider" />
          <button className="menu-item" role="menuitem" onClick={go("/settings/general")}>
            <Icon icon={Setting07Icon} /> Workspace settings
          </button>
          <button className="menu-item" role="menuitem" onClick={go("/settings/members")}>
            <Icon icon={UserAdd01Icon} /> Invite people
          </button>
          <div className="menu-divider" />
          <button className="menu-item" role="menuitem" onClick={go("/onboarding")}>
            <Icon icon={Logout01Icon} /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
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
    <aside className={collapsed ? "sidenav collapsed" : "sidenav"}>
      <div>
        <div className="sidenav-top">
          <WorkspaceMenu />
          <button className="icon-btn icon-btn-sm" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
            <Icon icon={SidebarLeftIcon} size={16} />
          </button>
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
