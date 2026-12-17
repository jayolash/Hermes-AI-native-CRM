"use client";

/*
 * Contacts (C01 list, C02 record panel). Same table pattern as Accounts:
 * views, column settings, sort, filters, import and new contact. Clicking a
 * row opens the 460px record panel with Hermes' brief, details and activity.
 * Up/down arrows move between contacts; Escape closes the panel.
 */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  Building03Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock04Icon,
  Copy01Icon,
  Database01Icon,
  Delete02Icon,
  Download01Icon,
  LeftToRightListBulletIcon,
  Mail01Icon,
  MoreHorizontalIcon,
  Note01Icon,
  SentIcon,
  Tag01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { AskHermesButton, Breadcrumb, CompanyLogo, HermesLogo, Icon, PersonPill, Tag, type Hue } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { Modal, usePopover } from "@/components/Overlay";
import { FilterButton, FilterChips, SortButton, applyFilters, applySorts, type Field, type Filter, type Sort } from "@/components/TableControls";
import { currentUser, initialAccounts } from "@/lib/data/accounts";
import { download, parseCsv } from "../accounts/AccountModals";
import { OWNERS } from "../accounts/AccountParts";

const RELATIONSHIPS = ["Champion", "Decision maker", "Exec sponsor", "At risk", "Cold", "New"];
const relationshipHue: Record<string, Hue> = {
  Champion: "green",
  "Decision maker": "purple",
  "Exec sponsor": "purple",
  "At risk": "amber",
  Cold: "rose",
  New: "blue",
};

type Contact = {
  id: string;
  name: string;
  account: string; // account id
  title: string;
  email: string;
  phone: string;
  relationship: string;
  lastTouch: string;
  touchDays: number;
  next: string;
  owner: string;
  brief?: string;
};

// C01: the twelve contacts in the Figma file.
const initialContacts: Contact[] = [
  { id: "c1", name: "Nan Yu", account: "notion", title: "Head of Brand", email: "nan@notion.so", phone: "+1 415 555 0142", relationship: "Champion", lastTouch: "Yesterday · email", touchDays: 1, next: "Send final preview", owner: "Joseph Ade", brief: "Nan is your day-to-day contact at Notion and replies within hours. She approved the launch copy on Sunday and wants a status call on Thursday." },
  { id: "c2", name: "Karri Saarinen", account: "framer", title: "Founder", email: "karri@framer.com", phone: "+31 20 555 0187", relationship: "Decision maker", lastTouch: "2 days ago · call", touchDays: 2, next: "Approve SOW v2", owner: "Tom Briggs" },
  { id: "c3", name: "Dylan Field", account: "figma", title: "CEO", email: "dylan@figma.com", phone: "+1 415 555 0119", relationship: "Exec sponsor", lastTouch: "3 weeks ago · email", touchDays: 21, next: "Book Q1 planning", owner: "Joseph Maiwada" },
  { id: "c4", name: "Ivan Zhao", account: "notion", title: "CEO", email: "ivan@notion.so", phone: "+1 415 555 0163", relationship: "Exec sponsor", lastTouch: "1 month ago · meeting", touchDays: 30, next: "No action", owner: "Joseph Maiwada" },
  { id: "c5", name: "Patrick Collison", account: "stripe", title: "CEO", email: "patrick@stripe.com", phone: "+353 1 555 0134", relationship: "Cold", lastTouch: "4 months ago · email", touchDays: 120, next: "Reconnect in Jan", owner: "Joseph Maiwada" },
  { id: "c6", name: "Dustin Moskovitz", account: "asana", title: "Co-founder", email: "dustin@asana.com", phone: "+1 415 555 0178", relationship: "At risk", lastTouch: "37 days ago · email", touchDays: 37, next: "Follow up on renewal", owner: "Ada Nwosu" },
  { id: "c7", name: "Aravind Srinivas", account: "perplexity", title: "CEO", email: "aravind@perplexity.ai", phone: "+1 650 555 0191", relationship: "New", lastTouch: "Today · intro", touchDays: 0, next: "Reply to intro", owner: "Ada Nwosu" },
  { id: "c8", name: "Eric Yuan", account: "zoom", title: "CEO", email: "eric@zoom.us", phone: "+1 408 555 0125", relationship: "Champion", lastTouch: "1 week ago · meeting", touchDays: 7, next: "Send case study", owner: "Joseph Maiwada" },
  { id: "c9", name: "Daniela Amodei", account: "anthropic", title: "President", email: "daniela@anthropic.com", phone: "+1 415 555 0150", relationship: "Decision maker", lastTouch: "5 days ago · email", touchDays: 5, next: "Share pitch deck", owner: "Ada Nwosu" },
  { id: "c10", name: "Stewart Butterfield", account: "slack", title: "Advisor", email: "stewart@slack.com", phone: "+1 415 555 0104", relationship: "Champion", lastTouch: "2 weeks ago · call", touchDays: 14, next: "Ask for referral", owner: "Ada Nwosu" },
  { id: "c11", name: "Andy Jassy", account: "amazon", title: "CEO", email: "andy@amazon.com", phone: "+1 206 555 0111", relationship: "Cold", lastTouch: "6 months ago", touchDays: 180, next: "No action", owner: "Tom Briggs" },
  { id: "c12", name: "Alex Chriss", account: "paypal", title: "CEO", email: "alex@paypal.com", phone: "+1 408 555 0139", relationship: "New", lastTouch: "Today · form", touchDays: 0, next: "Qualify lead", owner: "Tom Briggs" },
];

const accOf = (id: string) => initialAccounts.find((a) => a.id === id);
const accName = (c: Contact) => accOf(c.account)?.name ?? c.account;

const OPEN_DEALS: Record<string, string> = {
  notion: "Launch page · $30,000",
  framer: "Q1 retainer · $24,000",
  stripe: "Docs redesign · $80,000",
  asana: "2026 renewal · $48,000",
  perplexity: "Brand refresh · $18,000",
  zoom: "Case study series · $12,000",
  anthropic: "Pitch deck and site · $35,000",
  slack: "Onboarding videos · $22,000",
  paypal: "Config microsite · $60,000",
};

type Act = { icon: typeof Mail01Icon; text: string; sub: string };
function activityFor(c: Contact): Act[] {
  if (c.id === "c1")
    return [
      { icon: Mail01Icon, text: "Nan replied: “Copy works for us, 18 Dec confirmed”", sub: "Yesterday, 18:42 · email" },
      { icon: Calendar03Icon, text: "Launch page review with Nan and Ivan", sub: "Thu 11 Dec · 30 min · notes by Hermes" },
      { icon: SentIcon, text: "You sent the launch page preview", sub: "Tue 9 Dec · email" },
      { icon: CheckmarkCircle02Icon, text: "Hermes logged scope change: add pricing section", sub: "Mon 8 Dec · from email" },
    ];
  const first = c.name.split(" ")[0];
  return [
    { icon: Mail01Icon, text: `Last contact with ${first}`, sub: c.lastTouch },
    { icon: Calendar03Icon, text: `Intro call with ${first}`, sub: "Earlier · 30 min · notes by Hermes" },
    { icon: CheckmarkCircle02Icon, text: `Hermes set next step: ${c.next}`, sub: "From email" },
  ];
}
const briefFor = (c: Contact) =>
  c.brief ?? `${c.name.split(" ")[0]} is the ${c.title} at ${accName(c)} (${c.relationship.toLowerCase()}). Last touch: ${c.lastTouch.toLowerCase()}. Next step: ${c.next.toLowerCase()}.`;

const FIELDS: Field<Contact>[] = [
  { key: "relationship", label: "Relationship", icon: Tag01Icon, type: "enum", options: RELATIONSHIPS, get: (c) => c.relationship },
  { key: "account", label: "Account", icon: Building03Icon, type: "enum", get: accName },
  { key: "title", label: "Title", icon: UserIcon, type: "enum", get: (c) => c.title },
  { key: "owner", label: "Owner", icon: UserIcon, type: "enum", get: (c) => c.owner },
  { key: "name", label: "Name", icon: UserIcon, type: "text", get: (c) => c.name },
  { key: "email", label: "Email", icon: Mail01Icon, type: "text", get: (c) => c.email },
];
const SORT_FIELDS: Field<Contact>[] = [
  { key: "name", label: "Name", icon: UserIcon, type: "text", get: (c) => c.name },
  { key: "account", label: "Account", icon: Building03Icon, type: "text", get: accName },
  { key: "title", label: "Title", icon: UserIcon, type: "text", get: (c) => c.title },
  { key: "relationship", label: "Relationship", icon: Tag01Icon, type: "text", get: (c) => c.relationship },
  { key: "touch", label: "Last touch", icon: Clock04Icon, type: "number", get: (c) => c.touchDays },
];

const VIEWS = [
  { id: "all", label: "All contacts", test: () => true },
  { id: "mine", label: "My contacts", test: (c: Contact) => c.owner === currentUser },
  { id: "champions", label: "Champions", test: (c: Contact) => c.relationship === "Champion" },
  { id: "followup", label: "Needs follow-up", test: (c: Contact) => c.relationship === "At risk" || c.relationship === "Cold" },
];

type Col = { key: string; label: string; width: number; cell: (c: Contact) => React.ReactNode };
const COLS: Col[] = [
  {
    key: "account",
    label: "Account",
    width: 146,
    cell: (c) => {
      const a = accOf(c.account);
      return (
        <span className="cell-account" style={{ gap: 8 }}>
          <CompanyLogo name={accName(c)} src={a?.logo} /> {accName(c)}
        </span>
      );
    },
  },
  { key: "title", label: "Title", width: 138, cell: (c) => <span className="truncate block">{c.title}</span> },
  {
    key: "email",
    label: "Email",
    width: 189,
    cell: (c) => (
      <a className="link" href={`mailto:${c.email}`} onClick={(e) => e.stopPropagation()}>
        {c.email}
      </a>
    ),
  },
  { key: "relationship", label: "Relationship", width: 128, cell: (c) => <Tag hue={relationshipHue[c.relationship] ?? "grey"}>{c.relationship}</Tag> },
  { key: "lastTouch", label: "Last touch", width: 163, cell: (c) => <span className="truncate block">{c.lastTouch}</span> },
  { key: "next", label: "Next step", width: 180, cell: (c) => <span className="truncate block">{c.next}</span> },
  { key: "phone", label: "Phone", width: 150, cell: (c) => c.phone },
  { key: "owner", label: "Owner", width: 170, cell: (c) => <PersonPill name={c.owner} /> },
];
const DEFAULT_SHOWN = ["account", "title", "email", "relationship", "lastTouch", "next"];

export function ContactsTable() {
  const [contacts, setContacts] = useState(initialContacts);
  const [openId, setOpenId] = useState<string | null>(null);
  const [viewId, setViewId] = useState("all");
  const [shown, setShown] = useState(DEFAULT_SHOWN);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [sorts, setSorts] = useState<Sort[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [modal, setModal] = useState<"new" | "import" | null>(null);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const filterPop = usePopover();
  const view = VIEWS.find((v) => v.id === viewId)!;

  const rows = useMemo(() => applySorts(applyFilters(contacts.filter(view.test), FIELDS, filters), SORT_FIELDS, sorts), [contacts, view, filters, sorts]);
  const cols = shown.map((k) => COLS.find((c) => c.key === k)!).filter(Boolean);
  const idx = rows.findIndex((c) => c.id === openId);
  const open = idx >= 0 ? rows[idx] : null;

  // Arrow keys move between contacts while the panel is open; Escape closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "Escape") setOpenId(null);
      const to = e.key === "ArrowDown" ? rows[idx + 1] : e.key === "ArrowUp" ? rows[idx - 1] : undefined;
      if (to) {
        e.preventDefault();
        setOpenId(to.id);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, idx, rows]);

  const remove = (c: Contact) => {
    const before = contacts;
    setContacts(contacts.filter((x) => x.id !== c.id));
    setOpenId(null);
    setToast({ message: `Deleted ${c.name}`, undo: () => setContacts(before) });
  };

  return (
    <div className="split">
      <div className="split-main">
        <div className="header-bar">
          <Breadcrumb current="Contacts" />
          {!open && <AskHermesButton />}
        </div>
        <div className="header-bar">
          <div className="header-group">
            <ViewsMenu current={viewId} counts={Object.fromEntries(VIEWS.map((v) => [v.id, contacts.filter(v.test).length]))} onPick={setViewId} />
            <ColumnsMenu shown={shown} setShown={setShown} />
          </div>
          {!open && (
            <div className="header-group tight">
              <button className="btn btn-secondary" onClick={() => setModal("import")}>
                <Icon icon={Download01Icon} /> Import
              </button>
              <button className="btn btn-primary" onClick={() => setModal("new")}>
                <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New contact
              </button>
            </div>
          )}
        </div>
        <div className="header-bar filters-bar">
          <div className="header-group wrap">
            <SortButton fields={SORT_FIELDS} sorts={sorts} onChange={setSorts} />
            <FilterButton fields={FIELDS} rows={contacts} filters={filters} onChange={setFilters} onEdit={setEditing} noun="contacts" pop={filterPop} />
            <FilterChips fields={FIELDS} rows={contacts} filters={filters} onChange={setFilters} editing={editing} setEditing={setEditing} onAdd={() => filterPop.setOpen(true)} />
          </div>
          {filters.length > 0 && (
            <div className="header-group tight">
              <button className="btn btn-subtle" onClick={() => setFilters([])}>
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 172, minWidth: 172 }}>Name</th>
                {cols.map((c) => (
                  <th key={c.key} style={{ width: c.width, minWidth: c.width }}>
                    {c.label}
                  </th>
                ))}
                <th className="filler" aria-hidden />
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className={c.id === openId ? "open" : undefined} onClick={() => setOpenId(c.id)} style={{ cursor: "pointer" }}>
                  <td>
                    <PersonPill name={c.name} />
                  </td>
                  {cols.map((col) => (
                    <td key={col.key} style={{ maxWidth: col.width }}>
                      {col.cell(c)}
                    </td>
                  ))}
                  <td className="filler" aria-hidden />
                </tr>
              ))}
              <tr className="spacer-row" aria-hidden>
                {Array.from({ length: cols.length + 2 }, (_, i) => (
                  <td key={i} />
                ))}
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td className="num">{rows.length === contacts.length ? `${contacts.length} contacts` : `${rows.length} of ${contacts.length} contacts`}</td>
                {Array.from({ length: cols.length + 1 }, (_, i) => (
                  <td key={i} />
                ))}
              </tr>
            </tfoot>
          </table>
          {rows.length === 0 && (
            <div className="no-results">
              <p className="t-secondary">No contacts match these filters.</p>
              <button className="btn btn-secondary" onClick={() => (setFilters([]), setViewId("all"))}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {open && (
        <ContactPanel
          key={open.id}
          c={open}
          index={idx}
          total={rows.length}
          onStep={(d) => rows[idx + d] && setOpenId(rows[idx + d].id)}
          onClose={() => setOpenId(null)}
          onDelete={() => remove(open)}
          onToast={(m) => setToast({ message: m })}
        />
      )}

      {modal === "new" && (
        <NewContactModal
          onClose={() => setModal(null)}
          onCreate={(c) => {
            setContacts([...contacts, c]);
            setModal(null);
            setOpenId(c.id);
            setToast({ message: `Added ${c.name}`, undo: () => setContacts(contacts) });
          }}
        />
      )}
      {modal === "import" && (
        <ImportContactsModal
          onClose={() => setModal(null)}
          onImport={(list) => {
            setContacts([...contacts, ...list]);
            setModal(null);
            setToast({ message: `Imported ${list.length} contact${list.length === 1 ? "" : "s"}`, undo: () => setContacts(contacts) });
          }}
        />
      )}
      {toast && <Toast message={toast.message} onUndo={toast.undo} onClose={closeToast} />}
    </div>
  );
}

function ViewsMenu({ current, counts, onPick }: { current: string; counts: Record<string, number>; onPick: (id: string) => void }) {
  const pop = usePopover();
  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-secondary" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={Database01Icon} /> {VIEWS.find((v) => v.id === current)?.label} <Icon icon={ArrowDown01Icon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 34, left: 0, width: 210 }}>
          <div className="menu-label">Views</div>
          {VIEWS.map((v) => (
            <button key={v.id} className="menu-item" role="menuitem" data-active={v.id === current} onClick={() => (onPick(v.id), pop.setOpen(false))}>
              <span style={{ flex: 1 }}>{v.label}</span>
              <span className="t-secondary">{counts[v.id]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ColumnsMenu({ shown, setShown }: { shown: string[]; setShown: (s: string[]) => void }) {
  const pop = usePopover();
  const flip = (k: string) => setShown(shown.includes(k) ? shown.filter((x) => x !== k) : [...shown, k]);
  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-secondary" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={LeftToRightListBulletIcon} /> Column settings <Icon icon={ArrowDown01Icon} />
      </button>
      {pop.open && (
        <div className="popover columns-pop" role="dialog" aria-label="Column settings">
          <div className="menu-label">Columns</div>
          <label className="menu-item static">
            <input type="checkbox" className="checkbox" checked disabled /> Name <span className="t-secondary">Pinned</span>
          </label>
          {COLS.map((c) => (
            <label key={c.key} className="menu-item">
              <input type="checkbox" className="checkbox" checked={shown.includes(c.key)} onChange={() => flip(c.key)} /> {c.label}
            </label>
          ))}
          <div className="menu-divider" />
          <button className="menu-item" onClick={() => setShown(DEFAULT_SHOWN)}>
            Reset to default
          </button>
        </div>
      )}
    </div>
  );
}

function ContactPanel({
  c,
  index,
  total,
  onStep,
  onClose,
  onDelete,
  onToast,
}: {
  c: Contact;
  index: number;
  total: number;
  onStep: (d: -1 | 1) => void;
  onClose: () => void;
  onDelete: () => void;
  onToast: (m: string) => void;
}) {
  const more = usePopover();
  const sched = usePopover();
  const [acts, setActs] = useState(() => activityFor(c));
  const [note, setNote] = useState<string | null>(null);
  const a = accOf(c.account);
  const first = c.name.split(" ")[0];
  const saveNote = () => {
    if (note?.trim()) setActs([{ icon: Note01Icon, text: `You added a note: “${note.trim()}”`, sub: "Just now · note" }, ...acts]);
    setNote(null);
  };
  const book = (slot: string) => {
    setActs([{ icon: Calendar03Icon, text: `Invite sent to ${first} for ${slot}`, sub: "Just now · calendar" }, ...acts]);
    sched.setOpen(false);
    onToast(`Invite sent to ${first} for ${slot}`);
  };
  return (
    <aside className="account-panel" aria-label={`Contact: ${c.name}`}>
      <div className="panel-topbar">
        <button className="icon-btn" aria-label="Previous contact" disabled={index <= 0} onClick={() => onStep(-1)}>
          <Icon icon={ArrowUp01Icon} />
        </button>
        <button className="icon-btn" aria-label="Next contact" disabled={index >= total - 1} onClick={() => onStep(1)}>
          <Icon icon={ArrowDown01Icon} />
        </button>
        <span className="t-caption-medium t-secondary">
          Contact {index + 1} of {total}
        </span>
        {a && (
          <Link className="icon-btn" href={`/accounts/${a.id}`} aria-label={`Open ${a.name}`} title={`Open ${a.name}`}>
            <Icon icon={ArrowUpRight01Icon} />
          </Link>
        )}
        <span className="pop-anchor" {...more.anchor}>
          <button className={`icon-btn ${more.open ? "is-on" : ""}`} aria-label="More actions" aria-expanded={more.open} onClick={() => more.setOpen(!more.open)}>
            <Icon icon={MoreHorizontalIcon} />
          </button>
          {more.open && (
            <div className="menu" role="menu" style={{ top: 34, right: 0, width: 200 }}>
              <button
                className="menu-item"
                role="menuitem"
                onClick={async () => {
                  more.setOpen(false);
                  try {
                    await navigator.clipboard.writeText(c.email);
                    onToast("Email copied");
                  } catch {
                    onToast(c.email);
                  }
                }}
              >
                <Icon icon={Copy01Icon} /> Copy email
              </button>
              <div className="menu-divider" />
              <button className="menu-item danger" role="menuitem" onClick={() => (more.setOpen(false), onDelete())}>
                <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete contact
              </button>
            </div>
          )}
        </span>
        <button className="icon-btn" aria-label="Close panel" onClick={onClose}>
          <Icon icon={Cancel01Icon} />
        </button>
      </div>

      <div className="contact-head">
        <div className="contact-id">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="contact-photo" src={`/avatars/a0.png`} alt="" />
          <div>
            <h2>{c.name}</h2>
            <span className="t-secondary row-inline">
              {c.title} at <CompanyLogo name={accName(c)} src={a?.logo} /> <span className="t-primary">{accName(c)}</span>
            </span>
          </div>
        </div>
        <div className="row-inline" style={{ gap: 8 }}>
          <a className="btn btn-secondary" href={`mailto:${c.email}`}>
            <Icon icon={Mail01Icon} /> Email
          </a>
          <span className="pop-anchor" {...sched.anchor}>
            <button className="btn btn-secondary" aria-expanded={sched.open} onClick={() => sched.setOpen(!sched.open)}>
              <Icon icon={Calendar03Icon} /> Schedule
            </button>
            {sched.open && (
              <div className="menu" role="menu" style={{ top: 34, left: 0, width: 220 }}>
                <div className="menu-label">Free on both calendars</div>
                {["Thu 18 Dec, 10:00", "Thu 18 Dec, 14:30", "Fri 19 Dec, 11:00"].map((s) => (
                  <button key={s} className="menu-item" role="menuitem" onClick={() => book(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </span>
          <button className="btn btn-secondary" onClick={() => setNote("")}>
            <Icon icon={Note01Icon} /> Add note
          </button>
        </div>
      </div>

      <div className="panel-body">
        <div className="hermes-brief">
          <HermesLogo />
          <span>{briefFor(c)}</span>
        </div>
        {note != null && (
          <div className="section-block">
            <textarea
              autoFocus
              className="textarea"
              rows={3}
              placeholder={`Note about ${first}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && saveNote()}
            />
            <div className="row-end">
              <button className="btn btn-secondary" onClick={() => setNote(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={saveNote}>
                Save note
              </button>
            </div>
          </div>
        )}
        <div className="section-block">
          <div className="detail-list">
            {[
              ["Email", c.email],
              ["Phone", c.phone],
              ["Relationship", <Tag key="r" hue={relationshipHue[c.relationship] ?? "grey"}>{c.relationship}</Tag>],
              ["Owner", <PersonPill key="o" name={c.owner} />],
              ["Open deals", OPEN_DEALS[c.account] ?? "None"],
              ["Last touch", c.lastTouch],
            ].map(([k, v]) => (
              <div key={k as string} className="property-row">
                <span className="k">{k}</span>
                <span className="v">{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="section-block">
          <div className="section-head">
            <span className="t-label">Recent activity</span>
          </div>
          <div className="contact-activity">
            {acts.map((r, i) => (
              <div key={i} className="activity-line">
                <Icon icon={r.icon} />
                <span className="body">
                  <span>{r.text}</span>
                  <span className="sub">{r.sub}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

function NewContactModal({ onClose, onCreate }: { onClose: () => void; onCreate: (c: Contact) => void }) {
  const [name, setName] = useState("");
  const [account, setAccount] = useState(initialAccounts[0].id);
  const [title, setTitle] = useState("");
  const [email, setEmail] = useState("");
  const [relationship, setRelationship] = useState("New");
  const [owner, setOwner] = useState(currentUser);
  const create = () =>
    onCreate({
      id: `c${Date.now()}`,
      name: name.trim(),
      account,
      title: title.trim() || "No title",
      email: email.trim(),
      phone: "",
      relationship,
      lastTouch: "Just added",
      touchDays: 0,
      next: "Introduce yourself",
      owner,
    });
  return (
    <Modal
      title="New contact"
      onClose={onClose}
      width={480}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!name.trim()} onClick={create}>
            Create contact
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Full name</span>
        <input autoFocus className="input" placeholder="e.g. Ada Lovelace" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="grid-2">
        <label className="field">
          <span className="label-sm">Account</span>
          <select className="select" value={account} onChange={(e) => setAccount(e.target.value)}>
            {initialAccounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label-sm">Title</span>
          <input className="input" placeholder="e.g. Head of Brand" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field">
          <span className="label-sm">Email</span>
          <input className="input" type="email" placeholder={`name@${accOf(account)?.domain ?? "company.com"}`} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span className="label-sm">Relationship</span>
          <select className="select" value={relationship} onChange={(e) => setRelationship(e.target.value)}>
            {RELATIONSHIPS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label-sm">Owner</span>
          <select className="select" value={owner} onChange={(e) => setOwner(e.target.value)}>
            {OWNERS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>
    </Modal>
  );
}

const CONTACT_TEMPLATE = "Name,Account,Title,Email,Relationship\nAda Lovelace,Figma,Head of Design,ada@figma.com,New\n";

function ImportContactsModal({ onClose, onImport }: { onClose: () => void; onImport: (c: Contact[]) => void }) {
  const [rows, setRows] = useState<Contact[] | null>(null);
  const [error, setError] = useState("");
  const read = async (file: File) => {
    const grid = parseCsv(await file.text()).filter((r) => r.some((x) => x.trim()));
    const head = (grid[0] ?? []).map((h) => h.trim().toLowerCase());
    const col = (...n: string[]) => head.findIndex((h) => n.includes(h));
    const ni = col("name", "full name", "contact");
    if (ni < 0) return setError("We couldn’t find a “Name” column. Download the template to see the layout.");
    const at = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
    const [ai, ti, ei, ri] = [col("account", "company"), col("title", "job title"), col("email"), col("relationship")];
    setError("");
    setRows(
      grid.slice(1).map((r, n) => {
        const accName = at(r, ai);
        const acc = initialAccounts.find((a) => a.name.toLowerCase() === accName.toLowerCase());
        return {
          id: `imp${Date.now()}${n}`,
          name: at(r, ni),
          account: acc?.id ?? accName,
          title: at(r, ti),
          email: at(r, ei),
          phone: "",
          relationship: RELATIONSHIPS.includes(at(r, ri)) ? at(r, ri) : "New",
          lastTouch: "Imported",
          touchDays: 0,
          next: "Introduce yourself",
          owner: currentUser,
        };
      }),
    );
  };
  return (
    <Modal
      title="Import contacts"
      sub="Upload a CSV. Columns are matched by name."
      onClose={onClose}
      width={520}
      footer={
        <>
          <button className="btn btn-secondary" onClick={() => download("contacts-template.csv", CONTACT_TEMPLATE)} style={{ marginRight: "auto" }}>
            Download template
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!rows?.length} onClick={() => rows && onImport(rows)}>
            {rows?.length ? `Import ${rows.length} contact${rows.length === 1 ? "" : "s"}` : "Import"}
          </button>
        </>
      }
    >
      <label className="dropzone" onDragOver={(e) => e.preventDefault()} onDrop={(e) => (e.preventDefault(), e.dataTransfer.files[0] && read(e.dataTransfer.files[0]))}>
        <Icon icon={Download01Icon} size={18} />
        <span className="t-label">{rows ? `${rows.length} contacts ready` : "Drop a CSV here, or click to choose"}</span>
        <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
      </label>
      {error && <div className="error-line">{error}</div>}
      {rows && rows.length > 0 && (
        <div className="review-list">
          {rows.slice(0, 6).map((c) => (
            <div key={c.id} className="review-line">
              <span className="t-label">{c.name}</span>
              <span className="t-secondary">
                {c.title} · {c.email}
              </span>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
