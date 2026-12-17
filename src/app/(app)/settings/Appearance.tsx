"use client";

/*
 * Settings > Appearance: the one place to choose Light, Dark or System.
 * Each option shows a small picture of the app drawn with that mode's
 * own tokens (a data-theme attribute on the swatch scopes them).
 */
import { useTheme, type ThemePreference } from "@/lib/theme";

const options: { value: ThemePreference; label: string; sub: string }[] = [
  { value: "light", label: "Light", sub: "Always light" },
  { value: "dark", label: "Dark", sub: "Always dark" },
  { value: "system", label: "System", sub: "Match your computer" },
];

function Swatch({ theme }: { theme: "light" | "dark" }) {
  return (
    <div data-theme={theme} style={{ flex: 1, display: "flex", background: "var(--crm-bg-app)", padding: "8px 0 0 8px", gap: 6 }}>
      <div className="rail">
        <i style={{ width: "70%", background: "var(--crm-text-heading)" }} />
        <i style={{ width: "90%", background: "var(--crm-bg-nav-selected)", height: 8 }} />
        <i style={{ width: "60%", background: "var(--crm-text-tertiary)" }} />
        <i style={{ width: "75%", background: "var(--crm-text-tertiary)" }} />
      </div>
      <div className="panel" style={{ background: "var(--crm-bg-surface)", border: "1px solid var(--crm-border-panel)" }}>
        <i style={{ width: "40%", background: "var(--crm-text-accent)" }} />
        <i style={{ width: "90%", background: "var(--crm-border-table)" }} />
        <i style={{ width: "80%", background: "var(--crm-border-table)" }} />
        <i style={{ width: 28, height: 10, background: "var(--crm-bg-inverse)", borderRadius: 3 }} />
      </div>
    </div>
  );
}

export function Appearance() {
  const { preference, setPreference } = useTheme();
  return (
    <>
      <h1>Appearance</h1>
      <section>
        <h2>Theme</h2>
        <div className="theme-options" role="radiogroup" aria-label="Theme">
          {options.map((o) => (
            <button key={o.value} className="theme-option" role="radio" aria-checked={preference === o.value} onClick={() => setPreference(o.value)}>
              <div className="theme-swatch">
                {o.value === "system" ? (
                  <>
                    <Swatch theme="light" />
                    <Swatch theme="dark" />
                  </>
                ) : (
                  <Swatch theme={o.value} />
                )}
              </div>
              <span style={{ fontWeight: 500, color: "var(--crm-text-heading)" }}>{o.label}</span>
              <span className="t-caption t-secondary" style={{ lineHeight: 1.3 }}>
                {o.sub}
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
