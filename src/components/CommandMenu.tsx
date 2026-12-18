"use client";

/*
 * ⌘K command menu (Figma K01 3745:25927, K02 3745:26159).
 *
 * - ⌘K (Ctrl+K) opens or closes it from anywhere in the app; Esc closes it.
 * - With no search it lists Hermes prompts, Create and Go to (K01).
 * - Typing searches accounts, deals, contacts, meetings and emails (K02).
 *   The first row always asks Hermes about what you typed.
 * - ↑↓ move, ↵ opens, ⌘↵ asks Hermes.
 * - The shortcuts shown on the rows also work when the menu is closed:
 *   ⌘J Hermes, D new deal, A new account, N log a note, G then B/M/S to go
 *   to Daily Brief, Meetings or Settings. They are ignored while you type.
 * - "Log a note" has no Figma screen, so it opens a small modal in the
 *   same style as the others.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight01Icon,
  Briefcase06Icon,
  Building03Icon,
  Calendar04Icon,
  Clock01Icon,
  Mail01Icon,
  NoteIcon,
  Search02Icon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { Avatar, CompanyLogo, HermesLogo, Icon } from "./ui";
import { Modal } from "./Overlay";
import { Toast } from "./Toast";
import { useAccounts } from "@/lib/store/accounts";
import { initialDeals, fullMoney } from "@/lib/data/deals";
import { initialContacts } from "@/lib/data/contacts";
import { meetings } from "@/lib/data/meetings";

type Row = {
  id: string;
  icon: ReactNode;
  label: string;
  sub?: string;
  kbd?: string;
  arrow?: boolean;
  run: () => void;
};
type Group = { title?: string; rows: Row[] };

// Recent emails Hermes has logged (search only; opening one goes to its account).
const EMAILS = [
  { id: "e1", subject: "Re: SOW v2 signed", from: "Karri", when: "08:14", account: "framer" },
  { id: "e2", subject: "Re: Launch page copy", from: "Nan", when: "Yesterday", account: "notion" },
  { id: "e3", subject: "Invoice #1042 paid", from: "Linda", when: "Fri", account: "zoom" },
];

// How each account reads in search when it differs from the plain status (K02).
const ACCOUNT_NOTE: Record<string, string> = { framer: "Retainer · Over hours" };

const SUGGESTED = ["What changed with my clients this week?", "Draft a follow-up for Asana"];
const PER_GROUP = 4;

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
};

export function CommandMenu() {
  const router = useRouter();
  const { accounts } = useAccounts();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [noting, setNoting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const gAt = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);

  const show = useCallback(() => {
    setQ("");
    setActive(0);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const go = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router],
  );
  const ask = useCallback((text: string) => go(text.trim() ? `/hermes?ask=${encodeURIComponent(text.trim())}` : "/hermes"), [go]);
  const logNote = useCallback(() => {
    setOpen(false);
    setNoting(true);
  }, []);

  const create: Row[] = useMemo(
    () => [
      { id: "new-deal", icon: <Icon icon={Briefcase06Icon} />, label: "New deal", kbd: "D", run: () => go("/deals?new") },
      { id: "new-account", icon: <Icon icon={Building03Icon} />, label: "New account", kbd: "A", run: () => go("/accounts?new") },
      { id: "log-note", icon: <Icon icon={NoteIcon} />, label: "Log a note", kbd: "N", run: logNote },
    ],
    [go, logNote],
  );
  const goTo: Row[] = useMemo(
    () => [
      { id: "go-brief", icon: <Icon icon={Clock01Icon} />, label: "Daily Brief", kbd: "G B", run: () => go("/daily-brief") },
      { id: "go-meetings", icon: <Icon icon={Calendar04Icon} />, label: "Meetings", kbd: "G M", run: () => go("/meetings") },
      { id: "go-settings", icon: <Icon icon={Settings01Icon} />, label: "Settings", kbd: "G S", run: () => go("/settings") },
    ],
    [go],
  );

  const groups: Group[] = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term)
      return [
        {
          title: "Hermes",
          rows: [
            { id: "ask", icon: <HermesLogo size={16} />, label: "Ask Hermes anything", kbd: "⌘J", arrow: true, run: () => go("/hermes") },
            ...SUGGESTED.map((s, i) => ({ id: `sug${i}`, icon: <HermesLogo size={16} />, label: s, sub: "Suggested", run: () => ask(s) })),
          ],
        },
        { title: "Create", rows: create },
        { title: "Go to", rows: goTo },
      ];

    const has = (...xs: string[]) => xs.some((x) => x.toLowerCase().includes(term));
    const accName = (id: string) => accounts.find((a) => a.id === id)?.name ?? id;
    const out: Group[] = [
      { rows: [{ id: "ask", icon: <HermesLogo size={16} />, label: `Ask Hermes about “${q.trim()}”`, kbd: "↵", arrow: true, run: () => ask(q) }] },
      {
        title: "Accounts",
        rows: accounts
          .filter((a) => has(a.name, a.domain, a.category))
          .map((a) => ({
            id: `a-${a.id}`,
            icon: <CompanyLogo name={a.name} />,
            label: a.name,
            sub: `${a.domain} · ${ACCOUNT_NOTE[a.id] ?? (a.retainer ? "Retainer" : a.status)}`,
            run: () => go(`/accounts/${a.id}`),
          })),
      },
      {
        title: "Deals",
        rows: initialDeals
          .filter((d) => has(d.title, d.account))
          .map((d) => ({ id: `d-${d.id}`, icon: <Icon icon={Briefcase06Icon} />, label: d.title, sub: `${d.account} · ${d.stage} · ${fullMoney(d.value)}`, run: () => go(`/deals?open=${d.id}`) })),
      },
      {
        title: "Contacts",
        rows: initialContacts
          .filter((c) => has(c.name, c.email, accName(c.account)))
          .map((c) => ({ id: `c-${c.id}`, icon: <Avatar name={c.name} />, label: c.name, sub: `${c.title} · ${accName(c.account)}`, run: () => go(`/contacts?open=${c.id}`) })),
      },
      {
        title: "Meetings",
        rows: meetings
          .filter((m) => has(m.title, m.account))
          .map((m) => ({ id: `m-${m.id}`, icon: <Icon icon={Calendar04Icon} />, label: m.title, sub: `${m.day.split(" · ")[0]} ${m.time.split("–")[0]}`, run: () => go(`/meetings/${m.id}`) })),
      },
      {
        title: "Emails",
        rows: EMAILS.filter((e) => has(e.subject, e.from, accName(e.account))).map((e) => ({
          id: e.id,
          icon: <Icon icon={Mail01Icon} />,
          label: e.subject,
          sub: `${e.from} · ${e.when}`,
          run: () => go(`/accounts/${e.account}`),
        })),
      },
      { title: "Create", rows: create.filter((r) => has(r.label)) },
      { title: "Go to", rows: goTo.filter((r) => has(r.label)) },
    ];
    return out.map((g) => ({ ...g, rows: g.rows.slice(0, PER_GROUP) })).filter((g) => g.rows.length);
  }, [q, accounts, create, goTo, go, ask]);

  const flat = groups.flatMap((g) => g.rows);

  // Keep the highlighted row in view as the arrows move it.
  useEffect(() => {
    listRef.current?.querySelector(".cmd-item.active")?.scrollIntoView({ block: "nearest" });
  }, [active]);

  // App-wide shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && key === "k") {
        e.preventDefault();
        if (open) close();
        else show();
        return;
      }
      if (mod && key === "j") {
        e.preventDefault();
        go("/hermes");
        return;
      }
      if (open || noting || mod || e.altKey || isTyping(e.target) || document.querySelector(".modal")) return;
      if (Date.now() - gAt.current < 1500) {
        gAt.current = 0;
        const to = { b: "/daily-brief", m: "/meetings", s: "/settings" }[key];
        if (to) {
          e.preventDefault();
          go(to);
        }
        return;
      }
      if (key === "g") gAt.current = Date.now();
      else if (key === "d") go("/deals?new");
      else if (key === "a") go("/accounts?new");
      else if (key === "n") logNote();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, noting, show, close, go, logNote]);

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = flat.length;
      if (n) setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) ask(q);
      else flat[Math.min(active, flat.length - 1)]?.run();
    }
  };

  // Where each group's rows start in the flat list, for the highlight.
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.rows.length, 0));
  return (
    <>
      {open && (
        <div className="cmd-scrim" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className="cmd" role="dialog" aria-modal="true" aria-label="Command menu">
            <div className="cmd-search">
              <Icon icon={Search02Icon} size={16} color="var(--crm-icon-muted)" />
              <input
                autoFocus
                value={q}
                placeholder="Search or ask Hermes…"
                aria-label="Search or ask Hermes"
                role="combobox"
                aria-expanded="true"
                aria-controls="cmd-list"
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
              />
              <button className="cmd-chip esc" onClick={close}>
                esc
              </button>
            </div>
            <div className="cmd-list" id="cmd-list" role="listbox" ref={listRef}>
              {groups.map((g, gi) => (
                <div key={g.title ?? gi} role="group" aria-label={g.title} style={{ display: "contents" }}>
                  {g.title && <div className="cmd-group">{g.title}</div>}
                  {g.rows.map((r, ri) => {
                    const i = starts[gi] + ri;
                    return (
                      <button
                        key={r.id}
                        role="option"
                        aria-selected={i === active}
                        className={`cmd-item${i === active ? " active" : ""}`}
                        onMouseMove={() => i !== active && setActive(i)}
                        onClick={r.run}
                      >
                        {r.icon}
                        <span className="label">{r.label}</span>
                        {r.sub && <span className="sub">{r.sub}</span>}
                        <span className="spacer" />
                        {r.kbd && <span className="cmd-chip">{r.kbd}</span>}
                        {r.arrow && <Icon icon={ArrowUpRight01Icon} size={12} color="var(--crm-icon-muted)" />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="cmd-foot">
              <span>↑↓ to move</span>
              <span>↵ to open</span>
              <span>⌘↵ to ask Hermes</span>
            </div>
          </div>
        </div>
      )}
      {noting && (
        <NoteModal
          onClose={() => setNoting(false)}
          onSave={(name) => {
            setNoting(false);
            setToast(`Note logged to ${name}`);
          }}
        />
      )}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </>
  );
}

function NoteModal({ onClose, onSave }: { onClose: () => void; onSave: (accountName: string) => void }) {
  const { accounts } = useAccounts();
  const [account, setAccount] = useState(accounts[0]?.id ?? "");
  const [text, setText] = useState("");
  const name = accounts.find((a) => a.id === account)?.name ?? "";
  return (
    <Modal
      title="Log a note"
      sub="Hermes adds it to the account’s activity."
      onClose={onClose}
      width={440}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!text.trim()} onClick={() => onSave(name)}>
            Save note
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Account</span>
        <select className="select" value={account} onChange={(e) => setAccount(e.target.value)}>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="label-sm">Note</span>
        <textarea autoFocus className="textarea" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="What happened?" />
      </label>
    </Modal>
  );
}
