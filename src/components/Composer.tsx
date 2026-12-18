"use client";

/*
 * Hermes composer (design.md 12.4): a grey tray around a white input card.
 * Toolbar: attach (+), the "All sources" chip, the model picker and the
 * accent send button. Typing "@" opens the record menu (H02) and "/" opens
 * the command menu (H03).
 */
import { useRef, useState } from "react";
import Link from "next/link";
import {
  Add01Icon,
  Attachment01Icon,
  Cancel01Icon,
  Tick02Icon,
  ArrowDown01Icon,
  SentIcon,
  GlobeIcon,
  Building03Icon,
  DashboardSquare01Icon,
  DatabaseSync01Icon,
  Mail01Icon,
  Note01Icon,
  Calendar03Icon,
  TaskDone01Icon,
  UserIcon,
  GoogleIcon,
  SlackIcon,
  NoteIcon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { Avatar, CompanyLogo, Icon } from "./ui";
import { usePopover } from "./Overlay";
import { accounts } from "@/lib/data/accounts";

type MenuKind = "mention" | "slash" | null;

const commands = [
  { group: "Actions", items: [
    { label: "Draft an email", hint: "/email", icon: Mail01Icon },
    { label: "Prep a meeting", hint: "/prep", icon: Calendar03Icon },
    { label: "Create tasks", hint: "/tasks", icon: TaskDone01Icon },
    { label: "Summarise an account", hint: "/summary", icon: Note01Icon },
  ] },
  { group: "Workspace skills", items: [
    { label: "Weekly client report", hint: "/weekly-report", icon: Note01Icon },
    { label: "Retainer hours check", hint: "/hours", icon: DatabaseSync01Icon },
  ] },
];

const mentionGroups = [
  { group: "Accounts", icon: Building03Icon, items: accounts.slice(0, 3).map((a) => ({ label: a.name, src: a.logo })) },
  { group: "Contacts", icon: UserIcon, items: [{ label: "Nan Yu" }, { label: "Noah Okafor" }] },
  { group: "Deals", icon: DashboardSquare01Icon, items: [{ label: "Launch page · Notion" }, { label: "2026 renewal · Asana" }] },
];

// H01b: what Hermes can search. Web is off until you turn it on.
const SOURCES = [
  { name: "Gmail", icon: GoogleIcon, meta: "38 new" },
  { name: "Google Calendar", icon: Calendar03Icon, meta: "4 today" },
  { name: "Slack", icon: SlackIcon, meta: "#client channels" },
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
                <Icon icon={s.icon} size={16} />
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

export function Composer({
  placeholder = "Ask Hermes anything, or type @ to mention a record",
  compact = false,
  onSend,
}: {
  placeholder?: string;
  compact?: boolean;
  onSend?: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const [menu, setMenu] = useState<MenuKind>(null);
  const [files, setFiles] = useState<string[]>([]);
  const [sources, setSources] = useState<string[]>(DEFAULT_SOURCES);
  const [model, setModel] = useState(MODELS[0].name);
  const ref = useRef<HTMLTextAreaElement>(null);

  const onChange = (v: string) => {
    setText(v);
    const last = v.split(/\s/).pop() ?? "";
    setMenu(last.startsWith("@") ? "mention" : last.startsWith("/") ? "slash" : null);
  };

  const insert = (token: string) => {
    const parts = text.split(/(\s)/);
    parts[parts.length - 1] = token + " ";
    setText(parts.join(""));
    setMenu(null);
    ref.current?.focus();
  };

  const send = () => {
    if (!text.trim()) return;
    onSend?.(text.trim());
    setText("");
    setFiles([]);
    setMenu(null);
  };

  return (
    <div className="composer-tray">
      <div className="composer-card">
        <textarea
          ref={ref}
          className="composer-input"
          rows={1}
          value={text}
          placeholder={placeholder}
          aria-label="Message Hermes"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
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
          <button className="send-btn" aria-label="Send" disabled={!text.trim()} onClick={send}>
            <Icon icon={SentIcon} color="var(--crm-icon-on-accent)" />
          </button>
        </div>
      </div>

      {menu === "mention" && (
        <div className="menu composer-menu" role="listbox" aria-label="Mention a record">
          {mentionGroups.map((g) => (
            <div key={g.group}>
              <div className="menu-label">{g.group}</div>
              {g.items.map((i, idx) => (
                <button
                  key={i.label}
                  className="menu-item"
                  data-active={g.group === "Accounts" && idx === 0}
                  onClick={() => insert("@" + i.label.split(" ·")[0])}
                >
                  {"src" in i ? (
                    <CompanyLogo name={i.label} src={i.src} />
                  ) : g.group === "Contacts" ? (
                    <Avatar name={i.label} />
                  ) : (
                    <Icon icon={g.icon} />
                  )}
                  {i.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {menu === "slash" && (
        <div className="menu composer-menu" role="listbox" aria-label="Commands">
          {commands.map((g) => (
            <div key={g.group}>
              <div className="menu-label">{g.group}</div>
              {g.items.map((i, idx) => (
                <button key={i.label} className="menu-item" data-active={g.group === "Actions" && idx === 0} onClick={() => insert(i.hint)}>
                  <Icon icon={i.icon} />
                  <span style={{ flex: 1 }}>{i.label}</span>
                  <span className="t-tertiary t-caption">{i.hint}</span>
                </button>
              ))}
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
