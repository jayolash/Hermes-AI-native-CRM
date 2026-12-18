"use client";

/*
 * Hermes chat. H01 start screen (greeting, composer, suggestions, sources
 * banner), H02/H03 menus live in the composer, and sending a message plays
 * H04 (live steps) then H05 (answer: conclusion first, records, numbered
 * sources, actions). The answers are canned demo content for now.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Add01Icon,
  Alert02Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  Delete02Icon,
  MoreHorizontalIcon,
  NoteIcon,
  RepeatIcon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import { Composer } from "@/components/Composer";
import { Toast } from "@/components/Toast";
import { usePopover } from "@/components/Overlay";
import { CompanyLogo, HermesLogo, Icon, Tag } from "@/components/ui";
import { accounts } from "@/lib/data/accounts";

// H01 suggestion cards: icon, title, one line on what Hermes will do.
const suggestions = [
  { icon: Calendar03Icon, title: "Prep me for today", sub: "Meetings, approvals and who to reply to first" },
  { icon: Alert02Icon, title: "Who needs attention?", sub: "Clients and deals that have gone quiet" },
  { icon: NoteIcon, title: "Draft my weekly report", sub: "A client-ready summary of this week’s work" },
];

const plan = [
  { label: "Searched Gmail", meta: "38 threads from the last 7 days" },
  { label: "Read Client plans", meta: "Notion, Asana, Framer" },
  { label: "Checked meetings", meta: "4 today, 9 this week" },
  { label: "Writing the answer", meta: "" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** `initialQuestion` starts the chat already asked, e.g. "Try it" on a skill (/hermes?ask=…). */
export function HermesChat({ initialQuestion }: { initialQuestion?: string } = {}) {
  const [question, setQuestion] = useState<string | null>(initialQuestion ?? null);
  const [step, setStep] = useState(0);
  // Rendered on the client only, so the server and browser clocks can't disagree.
  const [hello, setHello] = useState("Hello");
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const more = usePopover();
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast("Link to this chat copied");
    } catch {
      setToast(window.location.href);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => setHello(greeting()));
    return () => cancelAnimationFrame(id);
  }, []);

  // Advance through the plan once a question is asked (H04 -> H05).
  useEffect(() => {
    if (!question || step >= plan.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), 700);
    return () => clearTimeout(t);
  }, [question, step]);

  const ask = (q: string) => {
    setQuestion(q);
    setStep(0);
  };

  return (
    <>
      <div className="header-bar chat-header">
        <span className="t-label" style={{ fontWeight: 500, color: "var(--crm-text-heading)" }}>
          {question ? question : "New chat"}
        </span>
        <div className="header-group" style={{ gap: 6 }}>
          <button className="btn btn-subtle" onClick={share}>
            <Icon icon={SentIcon} /> Share
          </button>
          <span className="pop-anchor" {...more.anchor}>
            <button className={`icon-btn ${more.open ? "is-on" : ""}`} aria-label="More" aria-expanded={more.open} onClick={() => more.setOpen(!more.open)}>
              <Icon icon={MoreHorizontalIcon} />
            </button>
            {more.open && (
              <div className="menu" role="menu" style={{ top: 34, right: 0, width: 200 }}>
                <button className="menu-item" role="menuitem" onClick={() => (more.setOpen(false), setQuestion(null), setStep(0))}>
                  <Icon icon={Add01Icon} /> New chat
                </button>
                <button className="menu-item" role="menuitem" onClick={() => (more.setOpen(false), share())}>
                  <Icon icon={Copy01Icon} /> Copy link
                </button>
                <div className="menu-divider" />
                <button
                  className="menu-item danger"
                  role="menuitem"
                  disabled={!question}
                  onClick={() => (more.setOpen(false), setQuestion(null), setStep(0), setToast("Chat deleted"))}
                >
                  <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete chat
                </button>
              </div>
            )}
          </span>
        </div>
      </div>

      {!question ? (
        <div className="chat-start">
          <div className="chat-column welcome">
            <div className="chat-hello">
              <HermesLogo size={36.57} />
              <h1 className="chat-greeting" suppressHydrationWarning>
                {hello}, Joseph
              </h1>
              <p className="t-secondary">I’ve read 38 emails and 4 meeting notes this morning. 2 things need your approval.</p>
            </div>
            <Composer onSend={ask} />
            <div className="suggestion-cards">
              {suggestions.map((s) => (
                <button key={s.title} className="suggestion-card" onClick={() => ask(s.title)}>
                  <Icon icon={s.icon} size={18} />
                  <span className="text">
                    <span className="title">{s.title}</span>
                    <span className="sub">{s.sub}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className="hermes-banner">
              <HermesLogo />
              Hermes can see Gmail, Google Calendar, Slack and all your records.
              <Link className="link" href="/settings/connections">
                Manage sources
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="chat-thread">
            <div className="chat-column">
              <div className="bubble-user">{question}</div>
              <Steps current={step} />
              {step >= plan.length && <Answer />}
            </div>
          </div>
          <div className="chat-footer">
            <div style={{ width: "100%", maxWidth: 720 }}>
              <Composer placeholder="Reply to Hermes…" onSend={ask} />
            </div>
            <span className="t-caption t-tertiary">Hermes can make mistakes. Check important details.</span>
          </div>
        </>
      )}
      {toast && <Toast message={toast} onClose={closeToast} />}
    </>
  );
}

function Steps({ current }: { current: number }) {
  return (
    <div className="stepper" aria-live="polite">
      {plan.map((p, i) => {
        const state = i < current ? "done" : i === current ? "running" : "pending";
        return (
          <div key={p.label} className={`step ${state}`}>
            {state === "done" ? (
              <Icon icon={CheckmarkCircle02Icon} size={16} color="var(--crm-tag-green-fg)" />
            ) : (
              <span className={state === "running" ? "loader" : "loader paused"} style={state === "pending" ? { animation: "none" } : undefined} />
            )}
            <div>
              <div className="label">{p.label}</div>
              {p.meta && <div className="meta">{p.meta}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Answer() {
  const rows = [
    { id: "asana", status: "At risk", hue: "rose" as const, note: "No reply in 37 days. Renewal on 15 Jan." },
    { id: "framer", status: "Over hours", hue: "amber" as const, note: "6 hours over retainer; invoice ready.", },
    { id: "notion", status: "Unblocked", hue: "green" as const, note: "Happy with 18 Dec, wants a status call." },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p>
        <strong style={{ fontWeight: 500 }}>Asana needs you most today.</strong> Framer is waiting on an invoice, and Notion only needs a
        status call <sup className="t-accent">[1]</sup>.
      </p>
      <div className="section-block" style={{ padding: 4, borderRadius: 12 }}>
        {rows.map((r) => {
          const a = accounts.find((x) => x.id === r.id)!;
          return (
            <div key={r.id} className="watch-row" style={{ padding: "8px 10px" }}>
              <CompanyLogo name={a.name} src={a.logo} />
              <span style={{ fontWeight: 500 }}>{a.name}</span>
              <Tag hue={r.hue}>{r.status}</Tag>
              <span className="sub truncate">{r.note}</span>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {["Gmail · Asana thread", "Client plan · Framer", "Calendar · Notion"].map((s, i) => (
          <span key={s} className="chip">
            <span className="t-accent">{i + 1}</span> {s}
          </span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button className="btn btn-secondary">Draft a nudge to Asana</button>
        <button className="btn btn-secondary">Review Framer invoice</button>
        <span style={{ flex: 1 }} />
        <button className="icon-btn" aria-label="Copy">
          <Icon icon={Copy01Icon} />
        </button>
        <button className="icon-btn" aria-label="Retry">
          <Icon icon={RepeatIcon} />
        </button>
      </div>
    </div>
  );
}
