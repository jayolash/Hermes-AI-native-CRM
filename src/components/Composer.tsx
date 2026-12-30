"use client";

/*
 * Hermes composer (design.md 12.4): a grey tray around a white input card.
 * Toolbar: attach (+), the "All sources" chip, the model picker and the
 * accent send button. Typing "@" opens the record menu (H02) and "/" opens
 * the command menu (H03).
 */
import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  Attachment01Icon,
  Cancel01Icon,
  Tick02Icon,
  ArrowDown01Icon,
  SentIcon,
  GlobeIcon,
  Building03Icon,
  Mail01Icon,
  Calendar03Icon,
  GoogleIcon,
  NoteIcon,
  Settings01Icon,
  PencilEdit02Icon,
  ChartIncreaseIcon,
  Search01Icon,
  SparklesIcon,
  DollarCircleIcon,
} from "@hugeicons/core-free-icons";
import { AppLogo, Icon, MaskIcon, type AppName } from "./ui";
import { usePopover } from "./Overlay";
import { accounts } from "@/lib/data/accounts";
import { initialContacts } from "@/lib/data/contacts";
import { initialDeals, shortMoney } from "@/lib/data/deals";

type MenuKind = "mention" | "slash" | null;
type MenuItem = { label: string; hint: string; insert: string; icon: IconSvgElement | "contacts" };

// H03: the "/" menu.
const COMMANDS: { group: string; items: MenuItem[] }[] = [
  {
    group: "Actions",
    items: [
      { label: "Draft an email", hint: "/email", insert: "/email", icon: Mail01Icon },
      { label: "Create a task", hint: "/task", insert: "/task", icon: Tick02Icon },
      { label: "Update a record", hint: "/update", insert: "/update", icon: PencilEdit02Icon },
      { label: "Build a report", hint: "/report", insert: "/report", icon: ChartIncreaseIcon },
      { label: "Summarise a meeting", hint: "/meeting", insert: "/meeting", icon: Calendar03Icon },
      { label: "Find accounts", hint: "/find", insert: "/find", icon: Search01Icon },
    ],
  },
  {
    group: "Your skills",
    items: [
      { label: "Weekly client report", hint: "/weekly", insert: "/weekly", icon: SparklesIcon },
      { label: "Proposal from brief", hint: "/proposal", insert: "/proposal", icon: SparklesIcon },
    ],
  },
];

// H02: the "@" menu. Figma lists two contacts and two deals that the demo
// data doesn't have, so they come first; the rest of the records follow.
const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? id;
const MENTIONS: { group: string; max: number; items: MenuItem[] }[] = [
  { group: "Accounts", max: 3, items: accounts.map((a) => ({ label: a.name, hint: "Account", insert: "@" + a.name, icon: Building03Icon })) },
  {
    group: "Contacts",
    max: 2,
    items: [
      { label: "Nan Yu", hint: "Notion" },
      { label: "Noah Okafor", hint: "Framer" },
      ...initialContacts.filter((c) => c.name !== "Nan Yu").map((c) => ({ label: c.name, hint: accountName(c.account) })),
    ].map((c) => ({ ...c, insert: "@" + c.label, icon: "contacts" as const })),
  },
  {
    group: "Deals",
    max: 2,
    items: [
      { label: "Notion renewal 2027", hint: "$250K" },
      { label: "Notion workspace rollout", hint: "$84K" },
      ...initialDeals.map((d) => ({ label: `${d.account} ${d.title.charAt(0).toLowerCase()}${d.title.slice(1)}`, hint: shortMoney(d.value) })),
    ].map((d) => ({ ...d, insert: "@" + d.label, icon: DollarCircleIcon })),
  },
];

function menuGroups(kind: MenuKind, query: string) {
  const q = query.toLowerCase();
  const has = (i: MenuItem) => i.label.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q);
  if (kind === "slash") return COMMANDS.map((g) => ({ group: g.group, items: g.items.filter(has) })).filter((g) => g.items.length);
  if (kind === "mention") return MENTIONS.map((g) => ({ group: g.group, items: g.items.filter(has).slice(0, g.max) })).filter((g) => g.items.length);
  return [];
}

// H01b: what Hermes can search. Web is off until you turn it on.
const SOURCES: { name: string; icon: IconSvgElement | null; app?: AppName; meta: string }[] = [
  { name: "Gmail", icon: GoogleIcon, meta: "38 new" },
  { name: "Google Calendar", icon: Calendar03Icon, meta: "4 today" },
  { name: "Slack", icon: null, app: "slack", meta: "#client channels" },
  { name: "Records", icon: Building03Icon, meta: "Accounts, contacts, deals" },
  { name: "Knowledge", icon: NoteIcon, meta: "12 docs" },
  { name: "Web", icon: GlobeIcon, meta: "Off by default" },
];
const DEFAULT_SOURCES = SOURCES.filter((s) => s.name !== "Web").map((s) => s.name);
const MODELS = [
  { name: "Sonnet 5", sub: "Fast and capable. Best for most work." },
  { name: "Opus 5", sub: "Deepest reasoning for long, hard questions." },
  { name: "Haiku 5", sub: "Quickest answers for simple lookups." },
];

function SourcesPicker({ sources, setSources }: { sources: string[]; setSources: (s: string[]) => void }) {
  const pop = usePopover();
  // Opens below the chip (H01b), or above it when there is no room below.
  const [up, setUp] = useState(false);
  // H01 calls the default set (everything but Web) "All sources".
  const isDefault = sources.length === DEFAULT_SOURCES.length && DEFAULT_SOURCES.every((s) => sources.includes(s));
  const label = isDefault || sources.length === SOURCES.length ? "All sources" : sources.length === 0 ? "No sources" : sources.length === 1 ? sources[0] : `${sources.length} sources`;
  const toggle = (name: string) => setSources(sources.includes(name) ? sources.filter((x) => x !== name) : [...sources, name]);
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button
        className="sources-chip"
        aria-expanded={pop.open}
        onClick={(e) => {
          setUp(e.currentTarget.getBoundingClientRect().bottom + 320 > window.innerHeight);
          pop.setOpen(!pop.open);
        }}
      >
        <Icon icon={GlobeIcon} /> {label} <Icon icon={ArrowDown01Icon} />
      </button>
      {pop.open && (
        <div className={`sources-pop${up ? " up" : ""}`} role="menu" aria-label="Sources">
          <div className="sources-head">
            <span>Hermes can search</span>
            <button onClick={() => setSources([])}>Clear</button>
          </div>
          {SOURCES.map((s) => {
            const on = sources.includes(s.name);
            return (
              <button key={s.name} className="sources-row" role="menuitemcheckbox" aria-checked={on} onClick={() => toggle(s.name)}>
                <span className={`src-check${on ? " on" : ""}`}>{on && <Icon icon={Tick02Icon} size={10} color="var(--crm-icon-on-inverse)" />}</span>
                {s.app ? <AppLogo app={s.app} size={16} /> : s.icon && <Icon icon={s.icon} size={16} />}
                <span className="name">{s.name}</span>
                <span className="meta">{s.meta}</span>
              </button>
            );
          })}
          <div className="sources-divider" />
          <Link href="/settings/connections" className="sources-row foot" role="menuitem" onClick={() => pop.setOpen(false)}>
            <Icon icon={Settings01Icon} color="var(--crm-icon-muted)" />
            <span className="name">Manage connected sources</span>
          </Link>
        </div>
      )}
    </span>
  );
}

function ModelPicker({ model, setModel }: { model: string; setModel: (m: string) => void }) {
  const pop = usePopover();
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="model-picker" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <ModelGlyph /> {model} <Icon icon={ArrowDown01Icon} color="var(--crm-icon-muted)" />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ bottom: 34, right: 0, width: 260 }}>
          {MODELS.map((m) => (
            <button key={m.name} className="menu-item" role="menuitemradio" aria-checked={m.name === model} onClick={() => (setModel(m.name), pop.setOpen(false))}>
              <span style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <span>{m.name}</span>
                <span className="t-secondary" style={{ fontSize: 12 }}>
                  {m.sub}
                </span>
              </span>
              {m.name === model && <Icon icon={Tick02Icon} />}
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

// Text width, for opening the @ and / menus under what you typed (H02).
let measurer: CanvasRenderingContext2D | null = null;
function textWidth(text: string, font: string) {
  measurer ??= document.createElement("canvas").getContext("2d");
  if (!measurer) return 0;
  measurer.font = font;
  return measurer.measureText(text).width;
}

export function Composer({
  placeholder = "Ask Hermes anything, or type @ to mention a record",
  compact = false,
  working = false,
  banner,
  onSend,
  onStop,
}: {
  placeholder?: string;
  compact?: boolean;
  /** H04: Hermes is answering. The input waits and send turns into stop. */
  working?: boolean;
  /** H11: a note above the input, e.g. a source Hermes can't reach. */
  banner?: ReactNode;
  /** Gets the text and the names of any attached files. */
  onSend?: (text: string, files: string[]) => void;
  onStop?: () => void;
}) {
  const [text, setText] = useState("");
  const [menu, setMenu] = useState<MenuKind>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [menuPos, setMenuPos] = useState({ left: 13, up: false });
  const [files, setFiles] = useState<string[]>([]);
  const [sources, setSources] = useState<string[]>(DEFAULT_SOURCES);
  const [model, setModel] = useState(MODELS[0].name);
  const ref = useRef<HTMLTextAreaElement>(null);
  const groups = menuGroups(menu, query);
  const flat = groups.flatMap((g) => g.items);

  const onChange = (el: HTMLTextAreaElement) => {
    const v = el.value;
    setText(v);
    const last = v.split(/\s/).pop() ?? "";
    const kind: MenuKind = last.startsWith("@") ? "mention" : last.startsWith("/") ? "slash" : null;
    if (kind && kind !== menu) {
      // Opens under the trigger character, 13px in at least (H02, H03), and
      // flips above the input when there is no room below.
      const line = v.slice(0, v.length - last.length).split("\n").pop() ?? "";
      const w = textWidth(line, getComputedStyle(el).font);
      const max = el.closest(".composer-tray")!.clientWidth - 320 - 13;
      setMenuPos({ left: Math.round(Math.min(max, Math.max(13, 1 + w))), up: el.getBoundingClientRect().top + 400 > window.innerHeight });
      setActive(0);
    }
    if (kind) setQuery(last.slice(1));
    else setActive(0);
    setMenu(kind);
  };

  const insert = (token: string) => {
    const parts = text.split(/(\s)/);
    parts[parts.length - 1] = token + " ";
    setText(parts.join(""));
    setMenu(null);
    ref.current?.focus();
  };

  const send = () => {
    if (!text.trim() || working) return;
    onSend?.(text.trim(), files);
    setText("");
    setFiles([]);
    setMenu(null);
  };

  const showMenu = menu && flat.length > 0;
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.items.length, 0));

  return (
    <div className={`composer-tray${banner ? " has-banner" : ""}`}>
      {banner && <div className="composer-banner">{banner}</div>}
      <div className="composer-card">
        <textarea
          ref={ref}
          className="composer-input"
          rows={1}
          value={text}
          placeholder={working ? "Hermes is working…" : placeholder}
          aria-label="Message Hermes"
          onChange={(e) => onChange(e.target)}
          onKeyDown={(e) => {
            if (showMenu) {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + flat.length) % flat.length);
                return;
              }
              if (e.key === "Enter" || e.key === "Tab") {
                e.preventDefault();
                insert(flat[Math.min(active, flat.length - 1)].insert);
                return;
              }
            }
            if (e.key === "Escape") setMenu(null);
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        {files.length > 0 && (
          <div className="composer-files">
            {files.map((f) => (
              <span key={f} className="edit-chip">
                <Icon icon={Attachment01Icon} size={12} /> {f}
                <button aria-label={`Remove ${f}`} onClick={() => setFiles(files.filter((x) => x !== f))}>
                  <Icon icon={Cancel01Icon} size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="composer-toolbar">
          <label className="icon-btn" aria-label="Attach" title="Attach a file">
            <Icon icon={Add01Icon} />
            <input type="file" multiple hidden onChange={(e) => setFiles([...files, ...Array.from(e.target.files ?? []).map((f) => f.name)])} />
          </label>
          <SourcesPicker sources={sources} setSources={setSources} />
          <span style={{ flex: 1 }} />
          {!compact && <ModelPicker model={model} setModel={setModel} />}
          {working ? (
            <button className="send-btn" aria-label="Stop" title="Stop" onClick={onStop}>
              <span className="stop-glyph" />
            </button>
          ) : (
            <button className="send-btn" aria-label="Send" disabled={!text.trim()} onClick={send}>
              <Icon icon={SentIcon} color="var(--crm-icon-on-accent)" />
            </button>
          )}
        </div>
      </div>

      {showMenu && (
        <div
          className={`menu composer-menu${menuPos.up ? " up" : ""}`}
          role="listbox"
          aria-label={menu === "mention" ? "Mention a record" : "Commands"}
          style={{ left: menuPos.left }}
        >
          {groups.map((g, gi) => (
            <div key={g.group} role="group" aria-label={g.group}>
              <div className="menu-label">{g.group}</div>
              {g.items.map((i, ii) => {
                const n = starts[gi] + ii;
                return (
                  <button
                    key={i.label}
                    className="menu-item"
                    role="option"
                    aria-selected={n === active}
                    data-active={n === active}
                    onMouseMove={() => n !== active && setActive(n)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insert(i.insert)}
                  >
                    {i.icon === "contacts" ? <MaskIcon name="contacts" /> : <Icon icon={i.icon} />}
                    <span className="label">{i.label}</span>
                    <span className="hint">{i.hint}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* The model mark exported from Figma ("Model icon", 16px, full colour). */
function ModelGlyph() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/icons/model.svg" alt="" width={16} height={16} />;
}
