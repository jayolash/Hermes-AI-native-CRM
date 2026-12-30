"use client";

/*
 * Everything Hermes asks before doing, or offers to undo after (v2):
 *  - H07 approval card. It says what will happen, who it affects and whether
 *    it can be undone. "Review first" is the default button (Enter).
 *  - H08 draft review panel
 *  - H09 receipt with a real 10 second countdown
 *  - H13 import, where merging can't be undone, so there is no "now" button
 *  - H14 small change: done straight away, with Undo
 */
import { useEffect, useRef, type ReactNode } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowTurnBackwardIcon,
  ArrowUp01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  Delete02Icon,
  Mail01Icon,
  SentIcon,
  Tick02Icon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { Avatar, HermesLogo, Icon, PersonPill, Tag } from "@/components/ui";
import { Fact } from "@/components/Fact";
import { useNow } from "@/components/useNow";
import { IMPORT, UNDO_MS, type ApprovalItem, type ImportParts, type Reply } from "./data";

const plural = (n: number, w: string) => `${n.toLocaleString("en-US")} ${w}${n === 1 ? "" : "s"}`;
const list = (names: string[]) => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const clock = (ms: number) => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const seconds = (ms: number) => plural(Math.min(UNDO_MS / 1000, Math.max(1, Math.ceil(ms / 1000))), "second");

/** The safe choice: focused when the card appears, so Enter picks it. */
function DefaultButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = document.activeElement;
    // Don't take the cursor away from someone who is typing.
    if ((el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) && el.value) return;
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <button ref={ref} className="btn btn-primary btn-default" onClick={onClick}>
      {children}
      <Icon icon={ArrowTurnBackwardIcon} color="var(--crm-text-on-inverse)" />
    </button>
  );
}

function CardHead({ title, sub }: { title: string; sub: string }) {
  return (
    <>
      <div className="ac-head">
        <span className="ac-dot" />
        <span className="grow">Waiting for you</span>
      </div>
      <div className="ac-row">
        <span className="text">
          <span className="title">{title}</span>
          <span className="sub">{sub}</span>
        </span>
      </div>
    </>
  );
}

function DoneRow({ icon, title, sub, onView }: { icon: IconSvgElement; title: string; sub: string; onView?: () => void }) {
  return (
    <div className="ac-row">
      <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" />
      <Icon icon={icon} />
      <span className="text">
        <span className="title">{title}</span>
        <span className="sub">{sub}</span>
      </span>
      {onView && (
        <button className="link-btn" onClick={onView}>
          View
        </button>
      )}
    </div>
  );
}

/** Nothing happened: you said no. */
function NotDone({ text, title, tag, rows }: { text: string; title: string; tag: string; rows: { id: string; icon: IconSvgElement; title: string; sub: string }[] }) {
  return (
    <>
      <p>{text}</p>
      <div className="approval-card">
        <div className="ac-head">
          <span className="grow">{title}</span>
          <Tag hue="grey">{tag}</Tag>
        </div>
        {rows.map((r) => (
          <div key={r.id} className="ac-row muted">
            <Icon icon={r.icon} />
            <span className="text">
              <span className="title">{r.title}</span>
              <span className="sub">{r.sub}</span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- H07 / H08 / H09 emails ---------------- */

export function ApprovalReply({
  reply,
  reviewing,
  onToggle,
  onReview,
  onSend,
  onReject,
  onUndo,
  go,
}: {
  reply: Extract<Reply, { kind: "approval" }>;
  /** Id of the draft open in the review panel; the card turns into the compact list (H08). */
  reviewing: string | null;
  onToggle: (id: string) => void;
  onReview: (id: string) => void;
  onSend: () => void;
  onReject: () => void;
  onUndo: () => void;
  go: (href: string) => void;
}) {
  const items = reply.items.filter((i) => i.status !== "discarded");
  if (reply.state === "done") return <Receipt items={items} onUndo={onUndo} go={go} />;
  if (reply.state === "rejected")
    return (
      <NotDone
        text="Okay, nothing was sent. The drafts stay in this chat if you change your mind."
        title={`${plural(reply.items.length, "email")} not sent`}
        tag="Not sent"
        rows={reply.items.map((i) => ({ id: i.id, icon: Mail01Icon, title: i.title, sub: i.sub }))}
      />
    );

  const sent = items.filter((i) => i.status === "sent").length;
  const intro = (
    <p>
      I drafted {plural(reply.items.length, "email")} in your tone. {sent ? `${sent} sent so far.` : "Nothing has been sent."}
    </p>
  );

  if (reviewing)
    return (
      <>
        {intro}
        <div className="ac-compact">
          {items.map((i) => (
            <button key={i.id} className={`ac-mini${i.id === reviewing ? " on" : ""}`} onClick={() => onReview(i.id)}>
              <Icon icon={Mail01Icon} />
              <span className="title">{i.title}</span>
              {i.status === "sent" ? (
                <Tag hue="green">Sent</Tag>
              ) : i.status === "saved" ? (
                <Tag hue="grey">Saved as draft</Tag>
              ) : i.id === reviewing ? (
                <Tag hue="blue">Reviewing</Tag>
              ) : (
                <Tag hue="amber">Waiting</Tag>
              )}
            </button>
          ))}
        </div>
      </>
    );

  const waiting = items.filter((i) => i.status === "waiting");
  const ticked = waiting.filter((i) => i.checked);
  const n = ticked.length;
  const clients = list(ticked.map((i) => i.client));
  return (
    <>
      {intro}
      <div className="approval-card">
        <CardHead
          title={n ? `Send ${n} client email${n === 1 ? "" : "s"}` : "No emails ticked"}
          sub={n === 0 ? "Tick the ones you want to send" : `${n === 1 ? "To" : "One each to"} ${clients}, from your Gmail`}
        />
        {items.map((i) => (
          <div key={i.id} className="ac-row">
            {i.status === "waiting" ? (
              <input type="checkbox" className="checkbox" checked={i.checked} aria-label={`Include ${i.title}`} onChange={() => onToggle(i.id)} />
            ) : (
              <Icon icon={CheckmarkCircle02Icon} color={i.status === "sent" ? "var(--crm-tag-green-fg)" : "var(--crm-icon-muted)"} />
            )}
            <Icon icon={Mail01Icon} />
            <span className="text">
              <span className="title">{i.title}</span>
              <span className="sub">{i.status === "sent" ? "Sent from your Gmail · logged to the account" : i.status === "saved" ? "Saved to your Gmail drafts" : i.sub}</span>
            </span>
            <button className="link-btn" onClick={() => onReview(i.id)}>
              Review
            </button>
          </div>
        ))}
        <Fact label="Who gets it">{n ? list(ticked.map((i) => i.to)) : "Nobody"}</Fact>
        <Fact label="Undo">10 seconds after sending, then not possible</Fact>
        <div className="ac-foot">
          <button className="btn btn-subtle" onClick={onReject}>
            Don’t send
          </button>
          <span className="grow" />
          <button className="btn btn-secondary" disabled={n === 0} onClick={onSend}>
            Send {n} now
          </button>
          <DefaultButton onClick={() => onReview((ticked[0] ?? waiting[0]).id)}>Review first</DefaultButton>
        </div>
      </div>
    </>
  );
}

/** H09: what went out, who approved it, and how long you have to take it back. */
function Receipt({ items, onUndo, go }: { items: ApprovalItem[]; onUndo: () => void; go: (href: string) => void }) {
  const sent = items.filter((i) => i.status === "sent");
  const saved = items.filter((i) => i.status === "saved");
  const last = Math.max(0, ...sent.map((i) => i.sentAt ?? 0));
  const now = useNow(sent.length ? last + UNDO_MS : null);
  const left = last + UNDO_MS - now;
  const canUndo = sent.filter((i) => (i.sentAt ?? 0) + UNDO_MS > now);
  const only = canUndo.length < sent.length ? ` for ${list(canUndo.map((i) => i.client))}` : "";
  const title = [sent.length && `${plural(sent.length, "email")} sent`, saved.length && `${plural(saved.length, "draft")} saved to Gmail`].filter(Boolean).join(", ");
  return (
    <>
      <p>
        {sent.length === 0
          ? "Done. Nothing was sent. You can finish the drafts in Gmail."
          : `Done. ${sent.length === 1 ? "The email is logged on its account" : "Each email is logged on its account"}, and I’ll tell you in the Daily Brief when anyone replies.`}
      </p>
      <div className="approval-card">
        <div className="ac-head">
          <span className="grow">{title}</span>
          {sent.length ? <Tag hue="green">Sent</Tag> : <Tag hue="grey">Saved as draft</Tag>}
        </div>
        {items.map((i) => (
          <DoneRow
            key={i.id}
            icon={Mail01Icon}
            title={i.title}
            sub={i.status === "saved" ? "Saved to your Gmail drafts" : "Sent from your Gmail · logged to the account"}
            onView={() => go(`/accounts/${i.account}`)}
          />
        ))}
        {sent.length > 0 && (
          <>
            <Fact label="Approved by">You, today at {clock(last)}</Fact>
            <Fact label="Undo">{left > 0 ? `${seconds(left)} left${only}, then not possible` : "Not possible any more"}</Fact>
          </>
        )}
        {sent.length > 0 && left > 0 && (
          <div className="ac-foot">
            <span className="grow" />
            <button className="btn btn-secondary" onClick={onUndo}>
              Undo send
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function PanelHead({ title, prev, next, onClose }: { title: string; prev?: () => void; next?: () => void; onClose: () => void }) {
  return (
    <div className="cs-head">
      <button className="icon-btn" aria-label="Previous" disabled={!prev} onClick={prev}>
        <Icon icon={ArrowUp01Icon} />
      </button>
      <button className="icon-btn" aria-label="Next" disabled={!next} onClick={next}>
        <Icon icon={ArrowDown01Icon} />
      </button>
      <span className="cs-title">{title}</span>
      <span className="grow" />
      <button className="icon-btn" aria-label="Close" onClick={onClose}>
        <Icon icon={Cancel01Icon} />
      </button>
    </div>
  );
}

/** H08: one draft at a time. Sending one leaves the others waiting. */
export function ReviewPanel({
  items,
  id,
  onNav,
  onClose,
  onDiscard,
  onSave,
  onSend,
  onUndo,
}: {
  items: ApprovalItem[];
  id: string;
  onNav: (id: string) => void;
  onClose: () => void;
  onDiscard: (id: string) => void;
  onSave: (id: string) => void;
  onSend: (id: string) => void;
  onUndo: (id: string) => void;
}) {
  const drafts = items.filter((i) => i.status !== "discarded");
  const idx = Math.max(0, drafts.findIndex((i) => i.id === id));
  const item = drafts[idx];
  const until = item?.status === "sent" ? (item.sentAt ?? 0) + UNDO_MS : null;
  const now = useNow(until);
  if (!item) return null;
  const left = until === null ? 0 : until - now;
  const done = item.status !== "waiting";
  const others = drafts.filter((i) => i.id !== item.id && i.status === "waiting").length;
  const label = `Email ${idx + 1} of ${drafts.length}`;
  return (
    <aside className="chat-side rv-panel" aria-label={label}>
      <PanelHead
        title={label}
        prev={idx > 0 ? () => onNav(drafts[idx - 1].id) : undefined}
        next={idx < drafts.length - 1 ? () => onNav(drafts[idx + 1].id) : undefined}
        onClose={onClose}
      />
      <div className="rv-fields">
        <div className="rv-field">
          <span className="k">From</span>
          <span>Joseph Ade (your Gmail)</span>
        </div>
        <div className="rv-field">
          <span className="k">To</span>
          <PersonPill name={item.to} />
        </div>
        <div className="rv-field">
          <span className="k">Subject</span>
          <span className="subject">{item.subject}</span>
        </div>
      </div>
      <div className="rv-body">
        {item.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <div className="rv-note">
          <HermesLogo size={16} />
          <span>{item.note}</span>
        </div>
      </div>
      <div className="facts">
        <Fact label="Who gets it">
          {item.to} only{others > 0 && `. The other ${others === 1 ? "email keeps" : `${others} emails keep`} waiting`}
        </Fact>
        <Fact label="Undo">
          {item.status === "saved"
            ? "Nothing was sent. The draft is in your Gmail"
            : item.status !== "sent"
              ? "10 seconds after sending, then not possible"
              : left > 0
                ? `${seconds(left)} left, then not possible`
                : "Not possible any more"}
        </Fact>
      </div>
      <div className="rv-foot">
        <button className="btn btn-subtle" disabled={done} onClick={() => onDiscard(item.id)}>
          <Icon icon={Delete02Icon} /> Discard
        </button>
        <span className="grow" />
        {left > 0 ? (
          <button className="btn btn-secondary" onClick={() => onUndo(item.id)}>
            Undo send
          </button>
        ) : (
          <button className="btn btn-secondary" disabled={done} onClick={() => onSave(item.id)}>
            Save to Gmail drafts
          </button>
        )}
        <button className="btn btn-primary" disabled={done} onClick={() => onSend(item.id)}>
          <Icon icon={SentIcon} color="var(--crm-text-on-inverse)" />
          {item.status === "sent" ? "Sent" : `Send to ${item.to}`}
        </button>
      </div>
    </aside>
  );
}

/* ---------------- H13 import ---------------- */

type ImportReplyState = Extract<Reply, { kind: "import" }>;
export type ImportPart = keyof ImportParts;
const PARTS: ImportPart[] = ["add", "merge", "assign"];

const num = (n: number) => n.toLocaleString("en-US");
const LEADS = num(IMPORT.leads);

/** The words on the card, worked out from what is ticked. */
function importWords(parts: ImportParts, merges: number) {
  const what = [parts.add && `import ${LEADS} leads`, merges > 0 && `merge ${plural(merges, "duplicate")}`].filter(Boolean).join(" and ");
  const assign = parts.add && parts.assign;
  return {
    title: what ? what.charAt(0).toUpperCase() + what.slice(1) : "Nothing ticked to import",
    who: assign
      ? `${IMPORT.reps.length} reps get new leads. No lead is contacted`
      : parts.add
        ? "New leads have no owner yet. No lead is contacted"
        : merges > 0
          ? "Only people you already have. No lead is contacted"
          : "Nobody",
    undo: [parts.add && `New leads${assign ? " and owners" : ""}: any time for 7 days`, merges > 0 && "Merges: not possible"].filter(Boolean).join(". ") || "Nothing to undo",
  };
}

const importRows = (merges: number) => [
  { id: "add" as const, icon: Add01Icon, title: `Add ${LEADS} new leads`, sub: `${IMPORT.badEmails} have an email that looks wrong. I’ll mark those for checking.` },
  { id: "merge" as const, icon: Copy01Icon, title: `Merge ${plural(merges, "duplicate")}`, sub: "Matched on email and company. Where they differ, your current values stay." },
  { id: "assign" as const, icon: UserCheck01Icon, title: `Assign to ${IMPORT.reps.length} reps by territory`, sub: "Merged records keep the owner they have now." },
];

export function ImportReply({
  reply,
  reviewing,
  onToggle,
  onReview,
  onImport,
  onCancel,
  onUndo,
}: {
  reply: ImportReplyState;
  /** The review panel is open and holds the buttons. */
  reviewing: boolean;
  onToggle: (part: ImportPart) => void;
  onReview: (part: ImportPart) => void;
  /** Import with these parts. Merging is only possible from the review panel. */
  onImport: (parts: ImportParts) => void;
  onCancel: () => void;
  onUndo: () => void;
}) {
  const { parts, state, file } = reply;
  const left = IMPORT.merges - reply.skipped.length;
  const merges = parts.merge ? left : 0;
  const words = importWords(parts, merges);

  if (state === "rejected")
    return <NotDone text="Okay, nothing was imported. The CRM hasn’t changed." title={`${file} not imported`} tag="Cancelled" rows={importRows(left)} />;

  if (state === "done" || state === "undone") {
    const undone = state === "undone";
    return (
      <>
        <p>
          {!undone
            ? parts.add
              ? `Done. ${IMPORT.badEmails} of the new leads are marked for checking, because their email looks wrong.`
              : "Done. Your current values stayed wherever the file was different."
            : `I took the ${LEADS} new leads out again.${merges > 0 ? ` The ${plural(merges, "merge")} can’t be undone, so ${merges === 1 ? "it stays" : "they stay"}.` : " Nothing from the file is in the CRM."}`}
        </p>
        <div className="approval-card">
          <div className="ac-head">
            <span className="grow">{[parts.add && `${LEADS} leads ${undone ? "removed" : "imported"}`, merges > 0 && `${plural(merges, "duplicate")} merged`].filter(Boolean).join(", ")}</span>
            {undone ? <Tag hue="grey">Undone</Tag> : <Tag hue="green">Done</Tag>}
          </div>
          {!undone && parts.add && <DoneRow icon={Add01Icon} title={`Added ${LEADS} new leads`} sub={`From ${file}`} />}
          {merges > 0 && <DoneRow icon={Copy01Icon} title={`Merged ${plural(merges, "duplicate")}`} sub="Your current values stayed where they differed" />}
          {!undone && parts.add && parts.assign && <DoneRow icon={UserCheck01Icon} title={`Assigned to ${IMPORT.reps.length} reps by territory`} sub="Merged records kept their owner" />}
          {reply.at !== undefined && <Fact label="Approved by">You, today at {clock(reply.at)}</Fact>}
          {!undone && <Fact label="Undo">{words.undo}</Fact>}
          {!undone && parts.add && (
            <div className="ac-foot">
              <span className="grow" />
              <button className="btn btn-secondary" onClick={onUndo}>
                Undo import
              </button>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <p>
        {LEADS} rows are new leads and {IMPORT.merges} look like people you already have. Nothing in the CRM has changed yet.
      </p>
      <div className="approval-card">
        <CardHead title={words.title} sub={`From ${file}, ${num(IMPORT.rows)} rows`} />
        {importRows(left).map((r) => {
          const off = r.id === "assign" && !parts.add;
          return (
            <div key={r.id} className="ac-row">
              <input type="checkbox" className="checkbox" checked={parts[r.id] && !off} disabled={off} aria-label={`Include: ${r.title}`} onChange={() => onToggle(r.id)} />
              <Icon icon={r.icon} />
              <span className="text">
                <span className="title">{r.title}</span>
                <span className="sub">{r.sub}</span>
              </span>
              <button className="link-btn" onClick={() => onReview(r.id)}>
                Review
              </button>
            </div>
          );
        })}
        <Fact label="Who it affects">{words.who}</Fact>
        <Fact label="Undo">{words.undo}</Fact>
        {!reviewing && (
          <div className="ac-foot">
            <button className="btn btn-subtle" onClick={onCancel}>
              Cancel
            </button>
            <span className="grow" />
            {parts.add && (
              <button className="btn btn-secondary" onClick={() => onImport({ ...parts, merge: false })}>
                {merges > 0 ? "Import without merging" : `Import ${LEADS} now`}
              </button>
            )}
            {merges > 0 ? (
              <DefaultButton onClick={() => onReview("merge")}>Review {plural(merges, "merge")}</DefaultButton>
            ) : (
              <DefaultButton onClick={() => onReview("add")}>Review leads</DefaultButton>
            )}
          </div>
        )}
      </div>
    </>
  );
}

/**
 * What the Review links on the import card open. Figma has no screen for it,
 * so it follows the H08 panel. This is the only place a merge can be approved.
 */
export function ImportPanel({
  reply,
  part,
  onNav,
  onClose,
  onSkip,
  onImport,
  onCancel,
}: {
  reply: ImportReplyState;
  part: ImportPart;
  onNav: (part: ImportPart) => void;
  onClose: () => void;
  onSkip: (id: string) => void;
  onImport: (parts: ImportParts) => void;
  onCancel: () => void;
}) {
  const { parts, skipped } = reply;
  const left = IMPORT.merges - skipped.length;
  const merges = parts.merge ? left : 0;
  const words = importWords(parts, merges);
  const idx = PARTS.indexOf(part);
  const title = part === "add" ? `${LEADS} new leads` : part === "merge" ? `${IMPORT.merges} merges` : `${IMPORT.reps.length} reps`;
  return (
    <aside className="chat-side rv-panel" aria-label={title}>
      <PanelHead
        title={title}
        prev={idx > 0 ? () => onNav(PARTS[idx - 1]) : undefined}
        next={idx < PARTS.length - 1 ? () => onNav(PARTS[idx + 1]) : undefined}
        onClose={onClose}
      />
      <div className="im-body">
        {part === "add" && (
          <>
            <p>
              {num(IMPORT.leads - IMPORT.badEmails)} rows are ready. {IMPORT.badEmails} have an email that looks wrong, like these:
            </p>
            {IMPORT.toCheck.map((r) => (
              <div key={r.email} className="im-row">
                <span className="text">
                  <span className="title">
                    {r.name} · {r.company}
                  </span>
                  <span className="sub">{r.email}</span>
                </span>
                <Tag hue="amber">Check email</Tag>
              </div>
            ))}
            <p className="t-secondary">All {IMPORT.badEmails} get the Check email mark, so you can fix them later.</p>
          </>
        )}
        {part === "merge" && (
          <>
            <p>
              {IMPORT.merges - IMPORT.differs.length} match exactly, so nothing on them changes. These {IMPORT.differs.length} have a different value in the file. Untick one to leave it out.
            </p>
            {IMPORT.differs.map((m) => (
              <label key={m.id} className="im-row pick">
                <input type="checkbox" className="checkbox" checked={!skipped.includes(m.id)} aria-label={`Merge ${m.name}`} onChange={() => onSkip(m.id)} />
                <Avatar name={m.name} />
                <span className="text">
                  <span className="title">
                    {m.name} · {m.company}
                  </span>
                  <span className="sub">
                    Keeps “{m.keep}”. The file says “{m.file}”
                  </span>
                </span>
              </label>
            ))}
          </>
        )}
        {part === "assign" && (
          <>
            <p>Each new lead goes to the rep who covers its country.</p>
            {IMPORT.reps.map((r) => (
              <div key={r.name} className="im-row">
                <Avatar name={r.name} />
                <span className="text">
                  <span className="title">{r.name}</span>
                  <span className="sub">{r.territory}</span>
                </span>
                <span className="t-secondary">{r.leads} leads</span>
              </div>
            ))}
          </>
        )}
      </div>
      <div className="facts">
        <Fact label="Who it affects">{words.who}</Fact>
        <Fact label="Undo">{words.undo}</Fact>
      </div>
      <div className="rv-foot">
        <button className="btn btn-subtle" onClick={onCancel}>
          Cancel
        </button>
        <span className="grow" />
        {merges > 0 && parts.add && (
          <button className="btn btn-secondary" onClick={() => onImport({ ...parts, merge: false })}>
            Import without merging
          </button>
        )}
        {merges > 0 && part !== "merge" ? (
          <button className="btn btn-primary" onClick={() => onNav("merge")}>
            Review {plural(merges, "merge")}
          </button>
        ) : (
          <button className="btn btn-primary" disabled={!parts.add && merges === 0} onClick={() => onImport({ ...parts, merge: merges > 0 })}>
            {merges === 0 ? `Import ${LEADS} leads` : parts.add ? `Import and merge ${merges}` : `Merge ${merges}`}
          </button>
        )}
      </div>
    </aside>
  );
}

/* ---------------- H14 small change ---------------- */

export function TaskReply({ reply, onUndo, go }: { reply: Extract<Reply, { kind: "task" }>; onUndo: () => void; go: (href: string) => void }) {
  const { task, undone } = reply;
  return (
    <>
      <p>{undone ? "Okay, I took the task out again." : task.client ? `Done. I added the task and linked it to ${task.client}.` : "Done. I added the task."}</p>
      <div className="approval-card">
        <div className={`ac-row one-line${undone ? " muted" : ""}`}>
          {!undone && <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" />}
          <Icon icon={Tick02Icon} />
          <span className="text">
            <span className="title">
              {task.title}
              {task.client && ` · ${task.client}`}
            </span>
            <span className="sub">{undone ? "Removed from your tasks" : task.when ? `${task.when}, in your tasks` : "No date yet, in your tasks"}</span>
          </span>
          {!undone && (
            <>
              <button className="link-btn" onClick={() => go("/daily-brief")}>
                View
              </button>
              <button className="btn btn-secondary" onClick={onUndo}>
                Undo
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
