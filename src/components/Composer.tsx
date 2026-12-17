"use client";

/*
 * Hermes composer (design.md 12.4): a grey tray around a white input card.
 * Toolbar: attach (+), the "All sources" chip, the model picker and the
 * accent send button. Typing "@" opens the record menu (H02) and "/" opens
 * the command menu (H03).
 */
import { useRef, useState } from "react";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp02Icon,
  Building03Icon,
  DashboardSquare01Icon,
  DatabaseSync01Icon,
  Mail01Icon,
  Note01Icon,
  Calendar03Icon,
  TaskDone01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { Avatar, CompanyLogo, Icon } from "./ui";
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
  { group: "Accounts", icon: Building03Icon, items: accounts.slice(0, 3).map((a) => ({ label: a.name, logo: a.logo })) },
  { group: "Contacts", icon: UserIcon, items: [{ label: "Nan Yu" }, { label: "Noah Okafor" }] },
  { group: "Deals", icon: DashboardSquare01Icon, items: [{ label: "Launch page · Notion" }, { label: "2026 renewal · Asana" }] },
];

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
    setMenu(null);
  };

  return (
    <div className="composer-tray">
      <div className="composer-card">
        <textarea
          ref={ref}
          className="composer-input"
          rows={compact ? 2 : 2}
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
        <div className="composer-toolbar">
          <button className="icon-btn icon-btn-sm" aria-label="Attach">
            <Icon icon={Add01Icon} />
          </button>
          <button className="chip">
            <Icon icon={DatabaseSync01Icon} size={12} /> All sources <Icon icon={ArrowDown01Icon} size={12} />
          </button>
          <span style={{ flex: 1 }} />
          {!compact && (
            <button className="btn btn-ghost" style={{ gap: 6 }}>
              <ModelGlyph /> Sonnet 5 <Icon icon={ArrowDown01Icon} color="var(--crm-icon-muted)" />
            </button>
          )}
          <button className="send-btn" aria-label="Send" disabled={!text.trim()} onClick={send}>
            <Icon icon={ArrowUp02Icon} color="var(--crm-icon-on-accent)" />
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
                  {"logo" in i && i.logo ? (
                    <CompanyLogo name={i.label} colour={i.logo} />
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

function ModelGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <line
          key={i}
          x1="7"
          y1="7"
          x2={7 + 6 * Math.cos((i * Math.PI) / 4)}
          y2={7 + 6 * Math.sin((i * Math.PI) / 4)}
          stroke="#D97757"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
