import { SettingsNav } from "./SettingsNav";

// S01–S05: Settings has no page header bar; the second-level nav carries the title.
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="settings">
      <SettingsNav />
      <div className="settings-content">
        <div className="settings-col">{children}</div>
      </div>
    </div>
  );
}
