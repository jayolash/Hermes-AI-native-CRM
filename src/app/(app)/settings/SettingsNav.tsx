"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui";
import { settingsTabs } from "./tabs";

// Second-level nav for Settings (S01–S05).
export function SettingsNav() {
  const pathname = usePathname();
  return (
    <nav className="settings-nav" aria-label="Settings">
      <h1 className="settings-title">Settings</h1>
      {settingsTabs.map((g) => (
        <div key={g.group} className="nav-group">
          <span className="t-overline" style={{ paddingLeft: 8 }}>
            {g.group}
          </span>
          <ul className="nav-list">
            {g.items.map((i) => (
              <li key={i.slug}>
                <Link href={`/settings/${i.slug}`} className="nav-item" aria-current={pathname === `/settings/${i.slug}` ? "page" : undefined}>
                  <Icon icon={i.icon} />
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
