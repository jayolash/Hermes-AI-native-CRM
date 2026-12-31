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
        <div key={g.group} className="settings-group">
          <span className="settings-group-label">{g.group}</span>
          {g.items.map((i) => (
            <Link key={i.slug} href={`/settings/${i.slug}`} className="settings-nav-item" aria-current={`${pathname}/`.startsWith(`/settings/${i.slug}/`) ? "page" : undefined}>
              <Icon icon={i.icon} />
              {i.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
