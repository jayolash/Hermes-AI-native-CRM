import { AskHermesButton, Breadcrumb } from "@/components/ui";
import { SettingsNav } from "./SettingsNav";

// Every /settings/* page shares the header and the second-level nav.
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Settings" />
        <AskHermesButton />
      </div>
      <div className="settings">
        <SettingsNav />
        <div className="settings-content">
          <div className="settings-col">{children}</div>
        </div>
      </div>
    </>
  );
}
