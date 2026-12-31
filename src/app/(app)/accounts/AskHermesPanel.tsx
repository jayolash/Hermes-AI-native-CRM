"use client";

/*
 * Ask Hermes about the accounts on screen (Figma 21). Answers come from the
 * table's own data, so the numbers always match what you see.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowExpand01Icon,
  Attachment01Icon,
  Cancel01Icon,
  Database01Icon,
  LeftToRightListBulletIcon,
  Refresh01Icon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import { CompanyLogo, HermesLogo, Icon } from "@/components/ui";
import { money, type Account } from "@/lib/data/accounts";

type Answer = {
  q: string;
  text: string;
  rows: { a: Account; sub: string; right: string; danger?: boolean }[];
  ids: string[];
  draft?: string;
};

function answer(q: string, list: Account[], focus?: Account): Answer {
  const s = q.toLowerCase();
  // Hermes never deletes: that is always done by a person.
  if (/\b(delete|erase|trash)\b/.test(s))
    return { q, text: "I can’t delete records or emails. Only a person can do that, and nothing has changed. Use Delete in the account’s ··· menu.", rows: [], ids: [] };
  if (focus && !/\b(all|which|accounts|clients)\b/.test(s)) {
    return {
      q,
      text: `${focus.name} is ${focus.status === "Prospect" ? "a prospect" : "an active client"} owned by ${focus.owner}. Last touch: ${focus.lastTouch.toLowerCase()}.${focus.renews ? ` The retainer renews on ${focus.renews}.` : ""}`,
      rows: [{ a: focus, sub: focus.description, right: focus.retainer ? `${money(focus.retainer)}/mo` : money(focus.revenue) }],
      ids: [focus.id],
      draft: "Draft a check-in",
    };
  }
  if (/renew/.test(s)) {
    const r = list.filter((a) => a.renews).sort((a, b) => Date.parse(`${a.renews} 2027`) - Date.parse(`${b.renews} 2027`)).slice(0, 4);
    return {
      q,
      text: `${r.length} retainers renew next. The first is ${r[0]?.name} on ${r[0]?.renews}.`,
      rows: r.map((a) => ({ a, sub: `${money(a.retainer ?? 0)} / mo · owner ${a.owner}`, right: a.renews! })),
      ids: r.map((a) => a.id),
      draft: "Draft renewal notes",
    };
  }
  if (/revenue|biggest|largest/.test(s)) {
    const r = [...list].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    return { q, text: `These are your ${r.length} biggest accounts by annual revenue.`, rows: r.map((a) => ({ a, sub: a.category, right: money(a.revenue) })), ids: r.map((a) => a.id) };
  }
  const quiet = list.filter((a) => a.status === "Active client" && a.lastTouchDays > 30).sort((a, b) => b.lastTouchDays - a.lastTouchDays);
  if (/heard|quiet|silent|30 days|touch|churn/.test(s) || quiet.length) {
    const total = quiet.reduce((n, a) => n + (a.retainer ?? 0), 0);
    return {
      q,
      text: `${quiet.length} active client${quiet.length === 1 ? " has" : "s have"} had no email or meeting in over 30 days. Together they make up $${(total / 1000).toFixed(1)}K of monthly retainer.`,
      rows: quiet.map((a) => ({ a, sub: `Last: ${a.lastTouch.split(" · ")[1]?.toLowerCase()}`, right: `${a.lastTouchDays} days`, danger: true })),
      ids: quiet.map((a) => a.id),
      draft: "Draft check-ins",
    };
  }
  return { q, text: "I couldn’t match that to your accounts. Try asking about renewals, revenue or who has gone quiet.", rows: [], ids: [] };
}

export function AskHermesPanel({
  accounts,
  scope,
  focus,
  onClose,
  onShowInTable,
  onToast,
}: {
  accounts: Account[];
  scope: string;
  focus?: Account;
  onClose: () => void;
  onShowInTable: (ids: string[]) => void;
  onToast: (msg: string) => void;
}) {
  const router = useRouter();
  const [thread, setThread] = useState<Answer[]>([]);
  const [text, setText] = useState("");
  const ask = (q: string) => {
    if (!q.trim()) return;
    setThread((t) => [...t, answer(q, accounts, focus)]);
    setText("");
  };
  const suggestions = focus ? [`What’s next with ${focus.name}?`, "Who is up for renewal?"] : ["Which clients haven’t heard from us in 30 days?", "Who is up for renewal?", "Biggest accounts by revenue"];

  return (
    <aside className="hermes-panel" aria-label="Ask Hermes">
      <div className="panel-topbar">
        <HermesLogo size={16} />
        <span className="t-label">Hermes</span>
        <span style={{ flex: 1 }} />
        <button className="icon-btn" aria-label="New chat" title="New chat" onClick={() => setThread([])}>
          <Icon icon={Refresh01Icon} />
        </button>
        <button className="icon-btn" aria-label="Open in Hermes" title="Open in Hermes" onClick={() => router.push("/hermes")}>
          <Icon icon={ArrowExpand01Icon} />
        </button>
        <button className="icon-btn" aria-label="Close Hermes" onClick={onClose}>
          <Icon icon={Cancel01Icon} />
        </button>
      </div>
      <div className="hermes-thread">
        <span className="scope-chip">
          <Icon icon={Database01Icon} /> Looking at: {scope}
        </span>
        {thread.length === 0 && <p className="t-secondary">Ask about the accounts on screen. Hermes reads Gmail, Slack and your calendar to answer.</p>}
        {thread.map((m, i) => (
          <div key={i} className="hermes-turn">
            <div className="bubble-user">{m.q}</div>
            <p>{m.text}</p>
            {m.rows.length > 0 && (
              <div className="answer-card">
                {m.rows.map((r) => (
                  <div key={r.a.id} className="answer-row">
                    <CompanyLogo name={r.a.name} src={r.a.logo} colour={r.a.tile} />
                    <span className="who">
                      <span className="t-label">{r.a.name}</span>
                      <span className="t-secondary">{r.sub}</span>
                    </span>
                    <span className={r.danger ? "danger" : "t-secondary"}>{r.right}</span>
                  </div>
                ))}
              </div>
            )}
            {m.ids.length > 0 && (
              <div className="answer-actions">
                <button className="btn btn-secondary" onClick={() => onShowInTable(m.ids)}>
                  <Icon icon={LeftToRightListBulletIcon} /> Show in table
                </button>
                {m.draft && (
                  <button className="btn btn-secondary" onClick={() => onToast(`${(m.draft ?? "").replace("Draft", "Drafted")} for ${m.ids.length} account${m.ids.length === 1 ? "" : "s"}. They’re waiting for you in Daily Brief.`)}>
                    <Icon icon={SentIcon} /> {m.draft}
                  </button>
                )}
              </div>
            )}
            {m.rows.length > 0 && (
              <span className="t-secondary" style={{ fontSize: 12 }}>
                Based on Gmail and Google Calendar · just now
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="hermes-foot">
        <div className="suggest-row">
          {suggestions.map((s) => (
            <button key={s} className="filter-pill" onClick={() => ask(s)}>
              {s}
            </button>
          ))}
        </div>
        <form
          className="ask-box"
          onSubmit={(e) => {
            e.preventDefault();
            ask(text);
          }}
        >
          <input placeholder={focus ? `Ask about ${focus.name}…` : "Ask about your accounts…"} value={text} onChange={(e) => setText(e.target.value)} aria-label="Ask Hermes" />
          <label className="icon-btn" aria-label="Attach a file" title="Attach a file">
            <Icon icon={Attachment01Icon} />
            <input type="file" hidden onChange={(e) => e.target.files?.[0] && onToast(`${e.target.files[0].name} attached`)} />
          </label>
          <button className="icon-btn" type="submit" aria-label="Send" disabled={!text.trim()}>
            <Icon icon={SentIcon} />
          </button>
        </form>
      </div>
    </aside>
  );
}
