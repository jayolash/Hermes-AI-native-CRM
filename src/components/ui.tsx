/*
 * Small building blocks from the design system (design.md section 6).
 * Each maps to one Figma component. Colours come only from CSS tokens.
 */
import Link from "next/link";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { illustrations, type IllustrationName } from "./illustrations-data";

/* ---------- Icon: HugeIcons, stroke rounded, 14px by default ---------- */
export function Icon({
  icon,
  size = 14,
  color = "var(--crm-icon-default)",
  className,
}: {
  icon: IconSvgElement;
  size?: number;
  color?: string;
  className?: string;
}) {
  // The pack is drawn at 24px with a 1.5px stroke. Rendering it at 14px
  // scales the stroke down too (to about 0.9px), which is the thin look
  // the design asks for.
  return <HugeiconsIcon icon={icon} size={size} color={color} className={className} aria-hidden />;
}

/* ---------- Brand marks ---------- */
export function HermesLogo({ size = 16 }: { size?: number }) {
  // Brand mark: never recolour (design.md section 5).
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-label="Hermes" role="img">
      <defs>
        <linearGradient id="hermes-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5AC8FF" />
          <stop offset="1" stopColor="#1C8CFF" />
        </linearGradient>
      </defs>
      <rect width="16" height="16" rx="4.5" fill="url(#hermes-g)" />
      <ellipse cx="6" cy="9.4" rx="1.5" ry="1.9" fill="#fff" />
      <ellipse cx="10" cy="9.4" rx="1.5" ry="1.9" fill="#fff" />
      <ellipse cx="6.3" cy="9.9" rx="0.6" ry="0.8" fill="#1C8CFF" />
      <ellipse cx="10.3" cy="9.9" rx="0.6" ry="0.8" fill="#1C8CFF" />
    </svg>
  );
}

export function WorkspaceLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      <rect width="20" height="20" rx="5" fill="#F4583A" />
      <path d="M6.5 14V8.2a3.5 3.5 0 0 1 7 0V14M6.5 11h7" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Tag (6.6) ---------- */
export type Hue = "amber" | "teal" | "purple" | "rose" | "blue" | "magenta" | "green" | "grey";

export function Tag({ hue, children }: { hue: Hue; children: React.ReactNode }) {
  return <span className={`tag tag-${hue}`}>{children}</span>;
}

export function NewBadge() {
  return <span className="badge-new">New</span>;
}

/* ---------- Avatar and person pill (6.7) ---------- */
const AVATAR_COLOURS = ["#C77D4A", "#7B61FF", "#2F9E75", "#D9488B", "#3E7BFA", "#B7892B", "#6B7280", "#E0603A"];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function Avatar({ name, size = 16 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <span
      className="avatar"
      title={name}
      style={{
        width: size,
        height: size,
        background: AVATAR_COLOURS[hash(name) % AVATAR_COLOURS.length],
        fontSize: Math.max(7, Math.round(size * 0.42)),
      }}
    >
      {size >= 20 ? initials : initials[0]}
    </span>
  );
}

export function PersonPill({ name }: { name: string }) {
  return (
    <span className="person-pill">
      <Avatar name={name} />
      <span className="truncate">{name}</span>
    </span>
  );
}

/* ---------- Company logo (6.9) ---------- */
// Demo data uses letter tiles rather than real brand marks.
export function CompanyLogo({ name, colour, size = 14 }: { name: string; colour: string; size?: number }) {
  return (
    <span
      className="company-logo"
      style={{ width: size, height: size, background: colour, fontSize: Math.round(size * 0.6) }}
      aria-hidden
    >
      {name[0]}
    </span>
  );
}

/* ---------- Breadcrumb (6.10) ---------- */
export function Breadcrumb({ trail, current }: { trail?: string[]; current: string }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      {trail?.map((t) => (
        <span key={t}>
          {t} <span aria-hidden>/</span>
        </span>
      ))}
      <span className="breadcrumb-current">{current}</span>
    </nav>
  );
}

/* ---------- Ask Hermes: always at the top right of a page (principle 4) ---------- */
export function AskHermesButton() {
  return (
    <Link href="/hermes" className="btn btn-subtle">
      <HermesLogo />
      Ask Hermes
    </Link>
  );
}

/* ---------- Empty-state illustration (section 13) ---------- */
export function Illustration({ name }: { name: IllustrationName }) {
  // The SVG markup is generated at build time from the design files by
  // scripts/build-illustrations.mjs; it contains no user input.
  return <div className="illo" dangerouslySetInnerHTML={{ __html: illustrations[name] }} />;
}

export function EmptyState({
  illustration,
  title,
  description,
  actions,
}: {
  illustration: IllustrationName;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <Illustration name={illustration} />
      <h2>{title}</h2>
      <p>{description}</p>
      {actions && <div className="actions">{actions}</div>}
    </div>
  );
}
