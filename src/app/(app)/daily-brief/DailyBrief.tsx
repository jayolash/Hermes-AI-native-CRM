"use client";

/*
 * Daily Brief (D01-D05). Home screen.
 * - Review opens a 460px side panel (D02); arrows step through approvals.
 * - Nothing is sent from the list itself (v2): each row says whether it can be
 *   undone, and Review is the only button. Sending from the panel removes the
 *   item and shows a toast with Undo for 10 seconds. When none are left, the
 *   section collapses to a green receipt (D03).
 * - Ticking a task strikes it through and moves it to the bottom (D05).
 */
import { useCallback, useState } from "react";
import Link from "next/link";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  Calendar04Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Copy01Icon,
  DollarCircleIcon,
  Mail01Icon,
  MoreHorizontalIcon,
  NoteIcon,
  SentIcon,
  SparklesIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Avatar, CompanyLogo, HermesLogo, Icon, PersonPill, Tag } from "@/components/ui";
import { usePopover } from "@/components/Overlay";
import { Composer } from "@/components/Composer";
import { Toast } from "@/components/Toast";
import { DraftEditor } from "@/components/DraftEditor";
import { Fact } from "@/components/Fact";
import { accounts } from "@/lib/data/accounts";
import { addedTasks } from "@/lib/store/tasks";

type Approval = {
  id: string;
  title: string;
  sub: string;
  icon: IconSvgElement;
  kind: "email" | "invoice" | "report";
  to: string[];
  subject: string;
  draft: string;
  note: string;
  /** Caption on the row: can it be undone? */
  undoNote: string;
  /** The two facts above the footer of the review panel. */
  who: string;
  undo: string;
  /** Label of the send button. */
  sendTo: string;
  sentAt?: number;
  /** Toast once it is approved (D03: "Invoice #1051 sent"). */
  sent: string;
};

const initialApprovals: Approval[] = [
  {
    id: "a1",
    title: "Reply to Nan Yu · Notion",
    sub: "Confirms the 18 Dec launch and offers a call on Thursday.",
    icon: Mail01Icon,
    kind: "email",
    to: ["Nan Yu"],
    subject: "Re: Launch page timing",
    draft:
      "Hi Nan,\n\nGreat to hear the copy works for your team. We’re confirmed for Wednesday 18 December, and I’ll send the final preview on Monday.\n\nThursday at 10:00 works for a status call. I’ll send an invite.\n\nBest,\nJoseph",
    note: "Drafted from Nan’s Sunday email, in your usual tone with Notion.",
    undoNote: "Undo within 10s of sending",
    who: "Nan Yu only, from your Gmail",
    undo: "10 seconds after sending, then not possible",
    sendTo: "Send to Nan Yu",
    sent: "Reply sent to Nan Yu",
  },
  {
    id: "a2",
    title: "Send invoice #1051 to Framer",
    sub: "$900 overage for 6 hours, agreed on Friday’s call.",
    icon: DollarCircleIcon,
    kind: "invoice",
    to: ["Noah Okafor"],
    subject: "Invoice #1051: 6 hours over retainer",
    draft:
      "Hi Noah,\n\nAs agreed on Friday’s call, here is invoice #1051 for the 6 hours over this month’s retainer: $900 at $150 an hour, due in 30 days.\n\nThanks,\nJoseph",
    note: "Drafted from Friday’s call notes and this month’s timesheet.",
    undoNote: "Can be voided, not unsent",
    who: "Noah Okafor only, from your Gmail",
    undo: "Not possible once sent. You can void the invoice",
    sendTo: "Send to Noah Okafor",
    sent: "Invoice #1051 sent",
  },
  {
    id: "a3",
    title: "Share weekly report with 4 clients",
    sub: "Hours, highlights and next week’s plan for each retainer.",
    icon: NoteIcon,
    kind: "report",
    to: ["Nan Yu", "Noah Okafor", "David Okafor", "Linda Obi"],
    subject: "Your weekly report: 14 December",
    draft:
      "Hi all,\n\nHere is this week’s report for your retainer: hours used, highlights and next week’s plan. Each of you gets your own copy.\n\nReply here if anything looks off.\n\nBest,\nJoseph",
    note: "Built from this week’s logged hours, meetings and tasks on each account.",
    undoNote: "Undo within 10s of sending",
    who: "4 clients, one copy each, from your Gmail",
    undo: "10 seconds after sending, then not possible",
    sendTo: "Send to 4 clients",
    sent: "Weekly report shared with 4 clients",
  },
];

/** The green receipt once every approval is done (D03). */
function receiptText(done: Approval[]) {
  const emails = done.filter((a) => a.kind !== "invoice").length;
  const invoices = done.filter((a) => a.kind === "invoice");
  const parts = [
    emails ? `${emails} ${emails === 1 ? "email" : "emails"} sent` : "",
    ...invoices.map((a) => (a.id === "a2" ? "invoice #1051 sent to Framer" : a.sent.toLowerCase())),
  ].filter(Boolean);
  const n = done.length;
  return `You approved ${n} ${n === 1 ? "item" : "items"}.${parts.length ? ` ${parts.join(", ")}.` : ""}`;
}

type Task = { id: string; label: string; due: string; done: boolean };
const initialTasks: Task[] = [
  { id: "t1", label: "Send SOC 2 pack to Joseph", due: "Today", done: false },
  { id: "t2", label: "Review Framer hero video", due: "Today", done: false },
  { id: "t3", label: "Prepare EMEA pilot pricing", due: "Tue", done: false },
  { id: "t4", label: "Book Asana renewal call", due: "Wed", done: false },
  { id: "t5", label: "Draft Q1 plan for Linear", due: "Fri", done: false },
];

const meetings = [
  { time: "10:00", title: "Linear QBR", who: "Karri, Nan · prep ready", next: true },
  { time: "12:30", title: "Notion status call", who: "Nan Yu" },
  { time: "15:00", title: "Internal: sprint review", who: "Design team" },
  { time: "17:00", title: "Framer weekly", who: "Noah Okafor" },
];

const watch = [
  { id: "notion", tag: "Unblocked", hue: "green" as const, note: "Replied on Sunday: happy with 18 Dec, wants a status call." },
  { id: "asana", tag: "At risk", hue: "rose" as const, note: "No reply in 37 days. Renewal on 15 Jan." },
  { id: "framer", tag: "Over hours", hue: "amber" as const, note: "Over retainer hours; invoice ready for approval." },
];

// Small changes Hermes made on its own. The ones that are easy to reverse have Undo.
const overnight: { id: string; text: string; undo?: string }[] = [
  { id: "o1", text: "Logged 12 emails to 5 accounts" },
  { id: "o2", text: "Updated the Client plan for Notion from Sunday’s email", undo: "Client plan for Notion put back as it was" },
  { id: "o3", text: "Prepared notes for today’s 4 meetings" },
  { id: "o4", text: "Moved “Security add-on” to Discovery after Apple’s reply", undo: "“Security add-on” moved back" },
];

const UNDO_MS = 10_000;
const timestamp = () => Date.now();
const canUndo = (a: Approval) => a.kind !== "invoice" && (a.sentAt ?? 0) + UNDO_MS > Date.now();

const acc = (id: string) => accounts.find((a) => a.id === id) ?? accounts[0];

function Entity({ id }: { id: string }) {
  const a = acc(id);
  return (
    <span className="inline-entity">
      <CompanyLogo name={a.name} src={a.logo} />
      {a.name}
    </span>
  );
}

export function DailyBrief() {
  const [approvals, setApprovals] = useState(initialApprovals);
  const [approved, setApproved] = useState<Approval[]>([]);
  const [showApproved, setShowApproved] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(() => [...addedTasks().map((t) => ({ ...t, done: false })), ...initialTasks]);
  const [undone, setUndone] = useState<string[]>([]);
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState<{ message: string; undo?: () => void; action?: { label: string; run: () => void }; duration?: number } | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  // Puts items back on the list, in their original order.
  const putBack = (items: Approval[]) => {
    setApproved((done) => done.filter((a) => !items.some((i) => i.id === a.id)));
    setApprovals((all) => [...all.filter((a) => !items.some((i) => i.id === a.id)), ...items].sort((a, b) => a.id.localeCompare(b.id)));
  };

  const send = (id: string) => {
    const item = approvals.find((a) => a.id === id)!;
    const idx = approvals.indexOf(item);
    const rest = approvals.filter((a) => a.id !== id);
    const sent = { ...item, sentAt: timestamp() };
    // Sent in the last 10 seconds: Undo takes all of these back together.
    const recent = [...approved.filter(canUndo), ...(item.kind === "invoice" ? [] : [sent])];
    setApprovals(rest);
    setApproved([...approved, sent]);
    // The review panel moves on to the next item, or closes.
    setReviewing(rest.length ? rest[Math.min(idx, rest.length - 1)].id : null);
    if (item.kind === "invoice")
      setToast({
        message: item.sent,
        duration: UNDO_MS,
        action: {
          label: "Void invoice",
          run: () => {
            setApproved((done) => done.filter((a) => a.id !== id));
            setToast({ message: "Invoice #1051 voided" });
          },
        },
      });
    else
      setToast({
        message: recent.length > 1 ? `${recent.length} sent` : item.sent,
        duration: UNDO_MS,
        undo: () => putBack(recent.filter(canUndo)),
      });
  };

  // Reject or snooze drops the item from today's list, with Undo.
  const drop = (id: string, message: string) => {
    const before = approvals;
    const rest = approvals.filter((a) => a.id !== id);
    const idx = before.findIndex((a) => a.id === id);
    setApprovals(rest);
    setEditing(false);
    setReviewing(rest.length ? rest[Math.min(idx, rest.length - 1)].id : null);
    setToast({ message, undo: () => setApprovals(before) });
  };
  const reject = (id: string) => drop(id, "Rejected. Hermes won’t send it");
  const snooze = (id: string) => drop(id, "Snoozed until tomorrow");

  const toggleTask = (id: string) => {
    const before = tasks;
    const t = tasks.find((x) => x.id === id)!;
    const updated = { ...t, done: !t.done };
    // Done tasks sink to the bottom for the rest of the day (D05).
    const others = tasks.filter((x) => x.id !== id);
    setTasks(updated.done ? [...others, updated] : [updated, ...others]);
    if (updated.done) setToast({ message: `Task done: ${t.label}`, undo: () => setTasks(before) });
  };

  const openTasks = tasks.filter((t) => !t.done).length;
  const current = approvals.find((a) => a.id === reviewing);
  const currentIdx = current ? approvals.indexOf(current) : -1;

  return (
    <div className="brief" style={{ position: "relative" }}>
      <div className="brief-main">
        <div className="brief-inner">
          <div>
            <div className="brief-date">Monday, 14 December</div>
            <h1 className="brief-title">
              Good morning, Joseph
            </h1>
          </div>

          <section className="morning-report" aria-label="Morning report">
            <header>
              <HermesLogo /> Morning report
            </header>
            <div className="body">
              Quiet weekend, busy Monday. <Entity id="notion" /> replied about the launch page, <Entity id="framer" /> approved the pricing
              copy, and <Entity id="asana" /> still hasn’t answered.{" "}
              <span className="inline-entity">
                <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" /> {initialApprovals.length} things
              </span>{" "}
              need your approval and you have{" "}
              <span className="inline-entity">
                <Icon icon={Calendar04Icon} color="var(--crm-text-link)" /> 4 meetings
              </span>
              , the first at 10:00 with Linear.
            </div>
          </section>

          <div className="stat-chips">
            <span className="prop-chip"><Icon icon={Mail01Icon} /> 38 new emails</span>
            <span className="prop-chip"><Icon icon={Calendar04Icon} /> 4 meetings</span>
            <span className="prop-chip"><Icon icon={CheckmarkCircle02Icon} /> {initialApprovals.length} approvals</span>
            <span className="prop-chip"><Icon icon={Tick02Icon} /> {openTasks} tasks due</span>
          </div>

          <section className="section">
            <div className="section-header">
              <h2>Needs your approval</h2>
              {approvals.length > 0 && <span className="count">{approvals.length}</span>}
              <span className="meta">{approvals.length ? "Prepared by Hermes overnight" : "All done"}</span>
            </div>
            {approvals.length === 0 ? (
              <>
                <div className="receipt">
                  <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" />
                  <span className="text">{receiptText(approved)}</span>
                  <button className="receipt-link" aria-expanded={showApproved} onClick={() => setShowApproved(!showApproved)}>
                    {showApproved ? "Hide" : "View"}
                  </button>
                </div>
                {showApproved &&
                  approved.map((a) => (
                    <div key={a.id} className="done-row">
                      <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" /> {a.sent}
                    </div>
                  ))}
              </>
            ) : (
              <div className="approval-card">
                {approvals.map((a) => (
                  <div key={a.id} className={`approval-row ${reviewing === a.id ? "selected" : ""}`}>
                    <span className="icon-tile"><Icon icon={a.icon} /></span>
                    <div className="text">
                      <div className="title">{a.title}</div>
                      <div className="sub truncate">{a.sub}</div>
                    </div>
                    <span className="undo-note">{a.undoNote}</span>
                    <button className="btn btn-subtle" onClick={() => setReviewing(a.id)}>
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="section">
            <div className="section-header">
              <h2>Clients to watch</h2>
              <span className="count">{watch.length}</span>
            </div>
            {watch.map((w) => {
              const a = acc(w.id);
              return (
                <div key={w.id} className="watch-row">
                  <CompanyLogo name={a.name} src={a.logo} />
                  <span className="name">{a.name}</span>
                  <Tag hue={w.hue}>{w.tag}</Tag>
                  <span className="sub truncate">{w.note}</span>
                  <Icon icon={ArrowUpRight01Icon} color="var(--crm-icon-muted)" />
                </div>
              );
            })}
          </section>

          <section className="section">
            <div className="section-header">
              <h2>What Hermes did overnight</h2>
              <span className="count">{overnight.length}</span>
              <span className="meta">See all</span>
            </div>
            {overnight.map((o) => {
              const off = undone.includes(o.id);
              return (
                <div key={o.id} className={`done-row${off ? " undone" : ""}`}>
                  <Icon icon={CheckmarkCircle02Icon} color={off ? "var(--crm-icon-muted)" : "var(--crm-tag-green-fg)"} />
                  <span className="grow">{o.text}</span>
                  {o.undo &&
                    (off ? (
                      <span>Undone</span>
                    ) : (
                      <button
                        className="link-btn"
                        aria-label={`Undo: ${o.text}`}
                        onClick={() => {
                          setUndone([...undone, o.id]);
                          setToast({ message: o.undo!, undo: () => setUndone((all) => all.filter((x) => x !== o.id)) });
                        }}
                      >
                        Undo
                      </button>
                    ))}
                </div>
              );
            })}
          </section>
        </div>
      </div>

      <aside className="brief-rail">
        <section>
          <div className="section-header">
            <h2>Today</h2>
            <span className="count">{meetings.length}</span>
          </div>
          <div className="rail-rows">
            {meetings.map((m) => (
              <div key={m.time} className={`meeting-row ${m.next ? "next" : ""}`}>
                <span className="time">{m.time}</span>
                <div className="what">
                  <div className="title">{m.title}</div>
                  <div className="who">{m.who}</div>
                </div>
                {m.next && (
                  <Link className="btn btn-secondary" href="/meetings/linear-qbr">
                    Prep
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
        <section className="section">
          <div className="section-header">
            <h2>Tasks due</h2>
            <span className="count">{openTasks}</span>
            <button className="icon-btn" aria-label="Add a task" style={{ marginLeft: "auto" }} onClick={() => setAdding(true)}>
              <Icon icon={Add01Icon} />
            </button>
          </div>
          {adding && (
            <form
              className="task-row"
              onSubmit={(e) => {
                e.preventDefault();
                const label = String(new FormData(e.currentTarget).get("task") ?? "").trim();
                if (label) setTasks((all) => [{ id: `t${Date.now()}`, label, due: "Today", done: false }, ...all]);
                setAdding(false);
              }}
            >
              <span className="task-check" aria-hidden />
              <input
                name="task"
                className="task-input"
                placeholder="New task"
                autoFocus
                onBlur={(e) => e.currentTarget.form?.requestSubmit()}
                onKeyDown={(e) => e.key === "Escape" && setAdding(false)}
              />
            </form>
          )}
          {tasks.map((t) => (
            <div key={t.id} className={`task-row ${t.done ? "done" : ""}`}>
              <button className="task-check" aria-label={t.done ? `Mark ${t.label} not done` : `Mark ${t.label} done`} onClick={() => toggleTask(t.id)}>
                {t.done && <Icon icon={CheckmarkCircle02Icon} color="var(--crm-text-secondary)" />}
              </button>
              <span className="label truncate">{t.label}</span>
              <span className="due">{t.due}</span>
              <Avatar name="Joseph Ade" />
            </div>
          ))}
        </section>
        <div style={{ marginTop: "auto" }}>
          <Composer compact placeholder="Ask about your day…" />
        </div>
      </aside>

      {current && (
        <aside className="review-panel" aria-label="Review approval">
          <div className="panel-topbar">
            <button className="icon-btn" aria-label="Previous approval" disabled={currentIdx <= 0} onClick={() => setReviewing(approvals[currentIdx - 1].id)}>
              <Icon icon={ArrowUp01Icon} />
            </button>
            <button
              className="icon-btn"
              aria-label="Next approval"
              disabled={currentIdx >= approvals.length - 1}
              onClick={() => setReviewing(approvals[currentIdx + 1].id)}
            >
              <Icon icon={ArrowDown01Icon} />
            </button>
            <span className="review-count">
              Approval {currentIdx + 1} of {approvals.length}
            </span>
            <span style={{ flex: 1 }} />
            <ReviewMore
              item={current}
              onCopy={() => {
                navigator.clipboard?.writeText(current.draft);
                setToast({ message: "Draft copied" });
              }}
              onSnooze={() => snooze(current.id)}
            />
            <button className="icon-btn" aria-label="Close" onClick={() => setReviewing(null)}>
              <Icon icon={Cancel01Icon} />
            </button>
          </div>
          <div className="review-fields">
            <div className="review-field">
              <span className="k">To</span>
              <span className="pills">
                {current.to.map((n) => (
                  <PersonPill key={n} name={n} />
                ))}
              </span>
            </div>
            <div className="review-field">
              <span className="k">Subject</span>
              <span className="subject">{current.subject}</span>
            </div>
          </div>
          <div className="review-body">
            {editing ? (
              <DraftEditor
                value={current.draft}
                onChange={(v) => setApprovals(approvals.map((x) => (x.id === current.id ? { ...x, draft: v } : x)))}
                onDone={() => setEditing(false)}
              />
            ) : (
              <div className="review-draft">
                {current.draft.split("\n\n").map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}
            <div className="review-note">
              <HermesLogo />
              <span>{current.note}</span>
            </div>
          </div>
          <div className="facts">
            <Fact label="Who gets it">{current.who}</Fact>
            <Fact label="Undo">{current.undo}</Fact>
          </div>
          <div className="panel-footer review-footer">
            <button className="btn btn-subtle" onClick={() => reject(current.id)}>
              Reject
            </button>
            <span style={{ flex: 1 }} />
            <button className={`btn btn-secondary ${editing ? "is-on" : ""}`} onClick={() => setEditing(!editing)}>
              <Icon icon={SparklesIcon} /> Edit with Hermes
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setEditing(false);
                send(current.id);
              }}
            >
              <Icon icon={SentIcon} color="var(--crm-icon-on-inverse)" /> {current.sendTo}
            </button>
          </div>
        </aside>
      )}

      {toast && <Toast message={toast.message} onUndo={toast.undo} action={toast.action} duration={toast.duration} onClose={closeToast} />}
    </div>
  );
}

/** The ⋯ menu in the review panel. Figma shows only the button, so it holds
 * the smallest useful set: copy the draft, open the account, snooze. */
function ReviewMore({ item, onCopy, onSnooze }: { item: Approval; onCopy: () => void; onSnooze: () => void }) {
  const pop = usePopover();
  const account = { a1: "notion", a2: "framer", a3: "" }[item.id as "a1" | "a2" | "a3"] ?? "";
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="icon-btn" aria-label="More" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={MoreHorizontalIcon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 34, right: 0, width: 200 }}>
          <button
            className="menu-item"
            role="menuitem"
            onClick={() => {
              onCopy();
              pop.setOpen(false);
            }}
          >
            <Icon icon={Copy01Icon} /> Copy draft
          </button>
          {account && (
            <Link className="menu-item" role="menuitem" href={`/accounts/${account}`}>
              <Icon icon={ArrowUpRight01Icon} /> Open account
            </Link>
          )}
          <button
            className="menu-item"
            role="menuitem"
            onClick={() => {
              onSnooze();
              pop.setOpen(false);
            }}
          >
            <Icon icon={Clock01Icon} /> Snooze until tomorrow
          </button>
        </div>
      )}
    </span>
  );
}
