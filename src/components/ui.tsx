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
  /** A HugeIcons icon, or the name of a Figma icon file in public/icons. */
  icon: IconSvgElement | string;
  size?: number;
  color?: string;
  className?: string;
}) {
  if (typeof icon === "string") return <MaskIcon name={icon} size={size} color={color} />;
  // The pack is drawn at 24px with a 1.5px stroke. Rendering it at 14px
  // scales the stroke down too (to about 0.9px), which is the thin look
  // the design asks for.
  return <HugeiconsIcon icon={icon} size={size} color={color} className={className} aria-hidden />;
}

/* ---------- MaskIcon: an icon exported from Figma (public/icons) ----------
 * Some icons in the Figma file are not in the free HugeIcons pack, so the
 * exact artwork is used. It is drawn as a mask, so the colour still comes
 * from a theme token and follows light and dark mode. */
export function MaskIcon({ name, size = 14, color }: { name: string; size?: number; color?: string }) {
  const url = `url(/icons/${name}.svg)`;
  return <span className="mask-icon" style={{ width: size, height: size, maskImage: url, WebkitMaskImage: url, backgroundColor: color }} aria-hidden />;
}

/* ---------- Brand marks ---------- */
export function HermesLogo({ size = 16 }: { size?: number }) {
  // Brand mark exported from Figma (Logo/Hermes). Never recolour (design.md section 5).
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/hermes.svg" width={size} height={size} alt="Hermes" className="hermes-logo" />;
}

export function WorkspaceLogo({ size = 20 }: { size?: number }) {
  // Acme workspace mark exported from Figma (Workspace switcher > Logo).
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/acme.svg" width={size} height={size} alt="" aria-hidden className="workspace-logo" />;
}

/* ---------- App logo: the real coloured logo of a connected app ----------
 * Use this wherever an app is named (Slack, Gmail...), never a line icon.
 * Files are the 24px Figma exports in public/logos/apps. */
export type AppName = "gmail" | "slack" | "google-calendar" | "google-drive" | "notion";

export function AppLogo({ app, size = 14 }: { app: AppName; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/logos/apps/${app}.svg`} alt="" width={size} height={size} className="app-logo" />;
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
// The design gives every person a photo. Demo people map to the nine photos
// exported from Figma; anyone else gets one picked from their name.
const PHOTOS = 9;
const PHOTO_FOR: Record<string, number> = {
  "Joseph Ade": 0,
  "David Okafor": 1,
  "Michael Adeyemi": 0,
  "James Bello": 2,
  "Deborah Eze": 3,
  "Sarah Lawal": 4,
  "Rebecca Musa": 5,
  "David Okoro": 6,
  "John Ade": 0,
  "Simon Peters": 2,
  "Linda Obi": 7,
  "Blessing Ude": 8,
  "Ada Nwosu": 0,
  "Tom Briggs": 0,
};

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function avatarSrc(name: string) {
  const i = PHOTO_FOR[name] ?? hash(name) % PHOTOS;
  return `/avatars/a${i}.png`;
}

// People Figma draws as initials rather than a photo (C03: Ada Nwosu "AN").
const INITIALS_HUE: Record<string, Hue> = { "Ada Nwosu": "purple" };

export function Avatar({ name, size = 16 }: { name: string; size?: number }) {
  const hue = INITIALS_HUE[name];
  if (hue)
    return (
      <span className={`avatar avatar-initials tag-${hue}`} title={name} style={{ width: size, height: size }}>
        {name
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)}
      </span>
    );
  return (
    <span className="avatar" title={name} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={avatarSrc(name)} alt="" width={size} height={size} />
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
// 14px tile, radius/sm, white backing, image contain. Logos exported from
// Figma live in /public/logos; any other company gets a letter tile.
const LOGOS = new Set(["apple", "figma", "notion", "stripe", "anthropic", "slack", "asana", "amazon", "perplexity", "framer", "zoom", "paypal"]);

export function logoSrc(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z]/g, "");
  return LOGOS.has(slug) ? `/logos/${slug}.png` : undefined;
}

export function CompanyLogo({ name, colour, size = 14, src }: { name: string; colour?: string; size?: number; src?: string }) {
  const img = src ?? logoSrc(name);
  if (img)
    return (
      <span className="company-logo has-img" style={{ width: size, height: size }} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt="" width={size} height={size} />
      </span>
    );
  return (
    <span
      className="company-logo"
      style={{ width: size, height: size, background: colour ?? "#5E6AD2", fontSize: Math.round(size * 0.6) }}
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
/** Opens Hermes. With onClick it opens a panel on the page instead of the Hermes screen. */
export function AskHermesButton({ onClick }: { onClick?: () => void } = {}) {
  if (onClick)
    return (
      <button className="btn btn-subtle" onClick={onClick}>
        <HermesLogo />
        Ask Hermes
      </button>
    );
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

/* ---------- Toggle (Figma Toggle 3849:130271): square 28×16 switch ---------- */
export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return <button className="toggle" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />;
}
