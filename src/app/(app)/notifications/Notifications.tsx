"use client";

/*
 * Notifications (N01 inbox, N02 empty). A 440px inbox with filters and
 * groups, and the selected item on the right with its actions.
 */
import { useState } from "react";
import { DraftEditor } from "@/components/DraftEditor";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  DollarCircleIcon,
  Mail01Icon,
  SentIcon,
  SlackIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { CompanyLogo, EmptyState, Icon, type Hue } from "@/components/ui";

type Kind = "Approvals" | "Mentions" | "Hermes";
type Item = {
  id: string;
  kind: Kind;
  group: "Approvals" | "Updates";
  title: string;
  sub: string;
  when: string;
  unread: boolean;
  icon: IconSvgElement;
  /** Tile colour; no hue means a plain grey tile. */
  hue?: Hue;
  flip?: boolean;
  /** The detail pane. */
  account?: string;
  source: string;
  stamp: string;
  heading: string;
  quote?: { from: string; text: string };
  body: string;
};

const initial: Item[] = [
  {
    id: "n1",
    kind: "Approvals",
    group: "Approvals",
    title: "Hermes drafted a reply to Nan Yu",
    sub: "Notion · Confirms the 18 Dec launch",
    when: "09:12",
    unread: true,
    icon: Mail01Icon,
    hue: "blue",
    account: "Notion",
    source: "Notion · Reply to Nan Yu",
    stamp: "Drafted 09:12",
    heading: "Re: Launch page timing",
    quote: { from: "Nan Yu · Sunday 19:04", text: "Copy works for our team. Can we confirm Wednesday 18th for launch? A quick status call this week would help too." },
    body: "Hi Nan,\n\nGreat to hear the copy works for your team. We’re confirmed for Wednesday 18 December, and I’ll send the final preview on Monday.\n\nThursday at 10:00 works for a status call. I’ll send an invite.\n\nBest,\nJoseph",
  },
  {
    id: "n2",
    kind: "Approvals",
    group: "Approvals",
    title: "Invoice #1051 is ready to send",
    sub: "Framer · $900 overage",
    when: "08:40",
    unread: true,
    icon: DollarCircleIcon,
    hue: "amber",
    account: "Framer",
    source: "Framer · Invoice #1051",
    stamp: "Drafted 08:40",
    heading: "Invoice #1051: December overage",
    body: "6 hours over the retainer at $150 an hour.\n\nTotal: $900, due in 30 days.",
  },
  {
    id: "n3",
    kind: "Approvals",
    group: "Approvals",
    title: "Weekly report ready for 4 clients",
    sub: "Hermes · Every Monday",
    when: "08:00",
    unread: true,
    icon: SentIcon,
    hue: "blue",
    source: "Hermes · Weekly report",
    stamp: "Drafted 08:00",
    heading: "Weekly report: 7–11 December",
    body: "Hi all,\n\nHere’s what we shipped this week, what’s next, and anything we need from you.\n\nBest,\nJoseph",
  },
  {
    id: "n4",
    kind: "Mentions",
    group: "Updates",
    title: "Karri mentioned you in #framer-acme",
    sub: "“@Joseph can we move the review to 4?”",
    when: "Yesterday",
    unread: false,
    icon: SlackIcon,
    flip: true,
    account: "Framer",
    source: "Slack · #framer-acme",
    stamp: "Yesterday",
    heading: "Karri mentioned you",
    quote: { from: "Karri Saarinen · Yesterday 16:20", text: "@Joseph can we move the review to 4?" },
    body: "",
  },
  {
    id: "n5",
    kind: "Hermes",
    group: "Updates",
    title: "Asana hasn’t replied in 37 days",
    sub: "Renewal on 15 Jan · at risk",
    when: "Yesterday",
    unread: false,
    icon: Alert02Icon,
    hue: "rose",
    account: "Asana",
    source: "Asana · Renewal",
    stamp: "Yesterday",
    heading: "Asana hasn’t replied in 37 days",
    body: "The renewal is on 15 January. Rebecca Hale last replied on 7 November.",
  },
  {
    id: "n6",
    kind: "Hermes",
    group: "Updates",
    title: "Notion moved to Won",
    sub: "Launch page · $30,000",
    when: "Fri",
    unread: false,
    icon: CheckmarkCircle02Icon,
    hue: "green",
    account: "Notion",
    source: "Notion · Launch page",
    stamp: "Fri",
    heading: "Notion moved to Won",
    body: "Launch page, $30,000. Hermes moved the deal after Nan Yu signed.",
  },
];

const FILTERS = ["All", "Approvals", "Mentions", "Hermes"] as const;

export function Notifications() {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<"All" | Kind>("All");
  const [selectedId, setSelectedId] = useState<string | null>("n1");
  const [editing, setEditing] = useState(false);
  const visible = items.filter((i) => filter === "All" || i.kind === filter);
  const selected = items.find((i) => i.id === selectedId);
  const count = (f: (typeof FILTERS)[number]) => items.filter((i) => f === "All" || i.kind === f).length;

  const open = (id: string) => {
    setSelectedId(id);
    setEditing(false);
    setItems((all) => all.map((i) => (i.id === id ? { ...i, unread: false } : i)));
  };
  const resolve = (id: string) => {
    const rest = items.filter((i) => i.id !== id);
    setItems(rest);
    setSelectedId(rest[0]?.id ?? null);
    setEditing(false);
  };

  if (items.length === 0)
    return <EmptyState illustration="notifications" title="You’re all caught up" description="Approvals, mentions and Hermes updates show up here. Nothing needs you right now." />;

  return (
    <div className="nt">
      <div className="nt-inbox">
        <div className="nt-head">
          <h1>Notifications</h1>
          <button className="btn btn-subtle" onClick={() => setItems((all) => all.map((i) => ({ ...i, unread: false })))}>
            <Icon icon={CheckmarkCircle02Icon} /> Mark all read
          </button>
        </div>
        <div className="nt-filters" role="tablist" aria-label="Filter notifications">
          {FILTERS.map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}>
              {f} <span className="count">{count(f)}</span>
            </button>
          ))}
        </div>
        <div className="nt-list">
          {(["Approvals", "Updates"] as const).map((g) => {
            const rows = visible.filter((i) => i.group === g);
            if (!rows.length) return null;
            return (
              <section key={g}>
                <div className="nt-group">{g}</div>
                {rows.map((i) => (
                  <button key={i.id} className="nt-item" aria-current={selectedId === i.id} data-unread={i.unread} onClick={() => open(i.id)}>
                    <span className={`nt-tile ${i.hue ? `tag-${i.hue}` : ""}`}>
                      <span style={i.flip ? { display: "flex", transform: "scaleY(-1)" } : { display: "flex" }}>
                        <Icon icon={i.icon} color={i.hue ? `var(--crm-tag-${i.hue}-fg)` : undefined} />
                      </span>
                    </span>
                    <span className="text">
                      <span className="title">{i.title}</span>
                      <span className="sub">{i.sub}</span>
                    </span>
                    <span className="side">
                      <span className="when">{i.when}</span>
                      {i.unread && <span className="dot" aria-label="Unread" />}
                    </span>
                  </button>
                ))}
              </section>
            );
          })}
        </div>
      </div>
      {selected && (
        <div className="nt-detail">
          <div className="nt-source">
            {selected.account && <CompanyLogo name={selected.account} />}
            <span className="where">{selected.source}</span>
            <span className="stamp">{selected.stamp}</span>
          </div>
          <h2>{selected.heading}</h2>
          {selected.quote && (
            <div className="nt-quote">
              <p className="from">{selected.quote.from}</p>
              <p>{selected.quote.text}</p>
            </div>
          )}
          {editing ? (
            <DraftEditor
              value={selected.body}
              onChange={(v) => setItems(items.map((x) => (x.id === selected.id ? { ...x, body: v } : x)))}
              onDone={() => setEditing(false)}
            />
          ) : (
            selected.body &&
            selected.body.split("\n\n").map((p, n) => (
              <p key={n} className="nt-para">
                {p}
              </p>
            ))
          )}
          <div className="nt-actions">
            {selected.kind === "Approvals" ? (
              <>
                <button className="btn btn-primary" onClick={() => resolve(selected.id)}>
                  <Icon icon={SentIcon} color="var(--crm-icon-on-inverse)" /> Approve and send
                </button>
                <button className="btn btn-secondary" aria-pressed={editing} onClick={() => setEditing(!editing)}>
                  <Icon icon={SparklesIcon} /> Edit with Hermes
                </button>
                <button className="btn btn-subtle" onClick={() => resolve(selected.id)}>
                  Reject
                </button>
              </>
            ) : (
              <button className="btn btn-secondary" onClick={() => resolve(selected.id)}>
                Mark as done
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
