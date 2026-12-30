"use client";

/*
 * "Edit with Hermes" on a draft: the draft becomes editable, with quick
 * rewrites (shorter, warmer, more formal) and a box to tell Hermes what to change.
 */
import { useState } from "react";
import { HermesLogo } from "./ui";

const REWRITES: { label: string; run: (t: string) => string }[] = [
  {
    label: "Shorter",
    run: (t) =>
      t
        .split("\n")
        .filter((l, i, all) => l.trim() !== "" || (all[i - 1] ?? "").trim() !== "")
        .map((l) => (l.length > 90 ? l.split(/(?<=[.!?])\s/)[0] : l))
        .join("\n"),
  },
  { label: "Warmer", run: (t) => (t.includes("Hope you") ? t : t.replace(/^(Hi[^\n]*\n\n?)/, "$1Hope you’re having a good week. ")) },
  { label: "More formal", run: (t) => t.replace(/^Hi /m, "Dear ").replace(/\bThanks\b/g, "Thank you").replace(/^Best,/m, "Kind regards,").replace(/’/g, "'") },
];

/** Changes a draft the way someone asked for ("make it shorter"). */
export function rewriteDraft(text: string, ask: string): string {
  const a = ask.trim().toLowerCase();
  const r = a.includes("short") ? REWRITES[0] : a.includes("warm") || a.includes("friend") ? REWRITES[1] : a.includes("formal") ? REWRITES[2] : null;
  return r ? r.run(text) : `${text.trimEnd()}\n\nP.S. ${ask.trim()}`;
}

export function DraftEditor({ value, onChange, onDone }: { value: string; onChange: (v: string) => void; onDone: () => void }) {
  const [ask, setAsk] = useState("");
  return (
    <div className="draft-editor">
      <textarea className="textarea" rows={Math.min(14, value.split("\n").length + 1)} value={value} onChange={(e) => onChange(e.target.value)} aria-label="Draft" />
      <div className="row-inline" style={{ gap: 6, flexWrap: "wrap" }}>
        <HermesLogo />
        {REWRITES.map((r) => (
          <button key={r.label} className="filter-pill" onClick={() => onChange(r.run(value))}>
            {r.label}
          </button>
        ))}
      </div>
      <form
        className="ask-box"
        onSubmit={(e) => {
          e.preventDefault();
          if (!ask.trim()) return;
          onChange(rewriteDraft(value, ask));
          setAsk("");
        }}
      >
        <input placeholder="Tell Hermes what to change…" value={ask} onChange={(e) => setAsk(e.target.value)} aria-label="Tell Hermes what to change" />
        <button className="btn btn-secondary btn-sm" type="submit" disabled={!ask.trim()}>
          Rewrite
        </button>
        <button className="btn btn-primary btn-sm" type="button" onClick={onDone}>
          Done
        </button>
      </form>
    </div>
  );
}
