"use client";

/*
 * Pieces of the Hermes chat screen, each matched to its Figma frame:
 * the Chats list (H05), the answer (H05), the canvas (H06) and chat
 * search (H10). The thinking line is in Thinking.tsx; everything that asks
 * for approval or offers Undo is in Approvals.tsx.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Add01Icon,
  Alert02Icon,
  Calendar04Icon,
  Cancel01Icon,
  Clock01Icon,
  Copy01Icon,
  Download04Icon,
  Mail01Icon,
  Menu01Icon,
  MoreHorizontalIcon,
  NoteIcon,
  RefreshIcon,
  Search02Icon,
  SentIcon,
  SparklesIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { ShaderEffect } from "@figma/expressive-components";
import * as stripes from "@/lib/custom-effects/thin-diagonal-lines";
import { AppLogo, CompanyLogo, HermesLogo, Icon, Tag } from "@/components/ui";
import { usePopover } from "@/components/Overlay";
import { accounts } from "@/lib/data/accounts";
import { ATTENTION, CANVASES, chatText, snippet, type CanvasDoc, type Chat, type Reply, type Source } from "./data";

/* ---------------- Chats list (H05) ---------------- */

const GROUPS: Chat["group"][] = ["Today", "Previous 7 days", "Older"];

export function ChatHistory({ chats, selected, onSelect, onNew, onSearch }: { chats: Chat[]; selected: string | null; onSelect: (id: string) => void; onNew: () => void; onSearch: () => void }) {
  return (
    <nav className="chat-history" aria-label="Chats">
      <div className="ch-head">
        <span>Chats</span>
        <button className="icon-btn" aria-label="Search chats" title="Search chats" onClick={onSearch}>
          <Icon icon={Search02Icon} />
        </button>
        <button className="icon-btn" aria-label="New chat" title="New chat" onClick={onNew}>
          <Icon icon={Add01Icon} />
        </button>
      </div>
      {GROUPS.map((g) => {
        const list = chats.filter((c) => c.group === g);
        if (!list.length) return null;
        return (
          <div key={g} className="ch-group">
            <div className="ch-label">{g}</div>
            {list.map((c) => (
              <button key={c.id} className="ch-item" aria-current={c.id === selected ? "page" : undefined} onClick={() => onSelect(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
        );
      })}
    </nav>
  );
}

/* ---------------- Message parts ---------------- */

export function HermesName() {
  return (
    <div className="hm-name">
      <HermesLogo size={16} /> Hermes
    </div>
  );
}


const SOURCE_ICON = { mail: Mail01Icon, calendar: Calendar04Icon, clock: Clock01Icon, note: NoteIcon } as const;

function SourceGlyph({ icon }: { icon: Source["icon"] }) {
  if (icon === "slack") return <AppLogo app="slack" />;
  return <Icon icon={SOURCE_ICON[icon]} />;
}

export function SourceChips({ sources, go }: { sources: Source[]; go: (href: string) => void }) {
  return (
    <div className="hm-sources">
      {sources.map((s, i) => (
        <button key={s.label} className="source-chip" onClick={() => go(s.href)} title={`Open ${s.label}`}>
          <span className="idx">{i + 1}</span>
          <SourceGlyph icon={s.icon} />
          {s.label}
        </button>
      ))}
    </div>
  );
}

function MessageTools({ text, onRetry, say }: { text: string; onRetry?: () => void; say: (m: string) => void }) {
  const more = usePopover();
  const copy = async (value: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* clipboard can be blocked; the toast still confirms the action */
    }
    say(msg);
  };
  return (
    <div className="hm-tools">
      <button className="icon-btn" aria-label="Copy answer" title="Copy" onClick={() => copy(text, "Answer copied")}>
        <Icon icon={Copy01Icon} />
      </button>
      {onRetry && (
        <button className="icon-btn" aria-label="Try again" title="Try again" onClick={onRetry}>
          <Icon icon={RefreshIcon} />
        </button>
      )}
      <span className="pop-anchor" {...more.anchor}>
        <button className={`icon-btn ${more.open ? "is-on" : ""}`} aria-label="More" aria-expanded={more.open} onClick={() => more.setOpen(!more.open)}>
          <Icon icon={MoreHorizontalIcon} />
        </button>
        {more.open && (
          <div className="menu" role="menu" style={{ top: 34, left: 0, width: 200 }}>
            <button
              className="menu-item"
              role="menuitem"
              onClick={() => {
                more.setOpen(false);
                copy(window.location.href, "Link to this answer copied");
              }}
            >
              <Icon icon={Copy01Icon} /> Copy link
            </button>
            <button
              className="menu-item"
              role="menuitem"
              onClick={() => {
                more.setOpen(false);
                say("Thanks. We’ll look at this answer");
              }}
            >
              <Icon icon={Alert02Icon} /> Report a problem
            </button>
          </div>
        )}
      </span>
    </div>
  );
}

/* ---------------- H05 answer ---------------- */

export function AttentionReply({
  reply,
  update,
  onDraft,
  go,
  say,
}: {
  reply: Extract<Reply, { kind: "attention" }>;
  update: (r: Partial<Extract<Reply, { kind: "attention" }>>) => void;
  onDraft: () => void;
  go: (href: string) => void;
  say: (m: string, undo?: () => void) => void;
}) {
  return (
    <>
      <p>{ATTENTION.text}</p>
      <div className="hm-records">
        {ATTENTION.rows.map((r) => {
          const a = accounts.find((x) => x.id === r.id)!;
          return (
            <div key={r.id} className="hm-record">
              <CompanyLogo name={a.name} src={a.logo} />
              <button className="body" onClick={() => go(`/accounts/${a.id}`)} title={`Open ${a.name}`}>
                <span className="top">
                  <span className="name">{a.name}</span>
                  <Tag hue={r.hue}>{r.status}</Tag>
                </span>
                <span className="note">{r.note}</span>
              </button>
              <span className="refs">
                {r.refs.map((n) => (
                  <button key={n} className="ref" aria-label={`Source ${n}`} title={ATTENTION.sources[n - 1].label} onClick={() => go(ATTENTION.sources[n - 1].href)}>
                    {n}
                  </button>
                ))}
              </span>
            </div>
          );
        })}
      </div>
      <div className="hm-actions">
        <button className="btn btn-primary" disabled={reply.drafted} onClick={onDraft}>
          <Icon icon={Mail01Icon} color="var(--crm-text-on-inverse)" /> Draft replies for all 3
        </button>
        <button className="btn btn-secondary" onClick={() => go(`/accounts?ids=${ATTENTION.rows.map((r) => r.id).join(",")}`)}>
          <Icon icon={Menu01Icon} /> Open as a view
        </button>
        <button
          className="btn btn-secondary"
          disabled={reply.briefed}
          onClick={() => {
            update({ briefed: true });
            say("Added to tomorrow’s Daily Brief", () => update({ briefed: false }));
          }}
        >
          <Icon icon={reply.briefed ? Tick02Icon : Clock01Icon} /> {reply.briefed ? "Added to Daily Brief" : "Add to Daily Brief"}
        </button>
      </div>
      <SourceChips sources={ATTENTION.sources} go={go} />
      <MessageTools text={ATTENTION.text} onRetry={() => update({ step: 0, open: undefined })} say={say} />
    </>
  );
}

/** A plain answer (H06, H11): text, then a canvas card, follow-up pills or sources. */
export function TextReply({
  text,
  sources,
  canvas,
  canvasOpen,
  pills,
  onCanvas,
  onPill,
  go,
}: {
  text: string;
  sources?: Source[];
  canvas?: CanvasDoc;
  canvasOpen?: boolean;
  pills?: string[];
  onCanvas?: () => void;
  onPill?: (p: string) => void;
  go: (h: string) => void;
}) {
  return (
    <>
      <p>{text}</p>
      {canvas && <CanvasCard doc={canvas} open={!!canvasOpen} onOpen={onCanvas!} />}
      {pills && pills.length > 0 && (
        <div className="hm-pills">
          {pills.map((p) => (
            <button key={p} className="hm-pill" onClick={() => onPill?.(p)}>
              {p}
            </button>
          ))}
        </div>
      )}
      {sources && <SourceChips sources={sources} go={go} />}
    </>
  );
}

export function CanvasCard({ doc, open, onOpen }: { doc: CanvasDoc; open: boolean; onOpen: () => void }) {
  return (
    <button className={`canvas-card${open ? " open" : ""}`} onClick={onOpen} aria-pressed={open}>
      <Icon icon={NoteIcon} />
      <span className="text">
        <span className="title">{doc.card}</span>
        <span className="sub">{doc.cardSub}</span>
      </span>
    </button>
  );
}

/* ---------------- H06 canvas ---------------- */

const STRIPES = [{ setup: stripes.setup, render: stripes.render, manifest: stripes.manifest, params: { thickness: 1, angle: 45, spacing: 5, lineOpacity: 0.4000000059604645, lineColor: { r: 1, g: 1, b: 1, a: 1 } } }];
const PX_PER_HOUR = 7.5; // 360px track = 48 hours (Figma H06)

export function canvasText(doc: CanvasDoc, short: boolean, plan: boolean) {
  const secs = [...(short && doc.short ? doc.short : doc.sections), ...(plan && doc.plan ? [doc.plan] : [])];
  return [
    `# ${doc.title}`,
    doc.meta,
    doc.alert ?? "",
    ...(doc.bars ? ["## Hours used against retainer", ...doc.bars.map((b) => `- ${b.name}: ${b.used} / ${b.limit} h`)] : []),
    ...secs.flatMap((s) => [`## ${s.heading}`, ...s.bullets.map((b) => `- ${b}`)]),
  ]
    .filter(Boolean)
    .join("\n");
}

export function CanvasPanel({ doc, short, plan, sent, onClose, onSend, say }: { doc: CanvasDoc; short: boolean; plan: boolean; sent: boolean; onClose: () => void; onSend: () => void; say: (m: string) => void }) {
  const sections = [...(short && doc.short ? doc.short : doc.sections), ...(plan && doc.plan ? [doc.plan] : [])];
  const text = canvasText(doc, short, plan);
  const report = !!doc.bars;
  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    say(`Exported ${doc.title}`);
  };
  return (
    <aside className="chat-side canvas" aria-label={doc.title}>
      <div className="cs-head canvas-head">
        <span className="cs-title">{doc.title}</span>
        {sent ? <Tag hue="green">Sent</Tag> : <Tag hue="amber">Draft</Tag>}
        <span style={{ flex: 1 }} />
        <button
          className="icon-btn"
          aria-label="Copy"
          title="Copy"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
            } catch {
              /* blocked clipboard; still confirm */
            }
            say(`${doc.title} copied`);
          }}
        >
          <Icon icon={Copy01Icon} />
        </button>
        <button className="btn btn-secondary" onClick={exportFile}>
          <Icon icon={Download04Icon} /> Export
        </button>
        <button className="btn btn-primary" disabled={sent} onClick={onSend}>
          <Icon icon={SentIcon} color="var(--crm-text-on-inverse)" /> {report ? "Send to clients" : "Send"}
        </button>
        <button className="icon-btn" aria-label="Close" onClick={onClose}>
          <Icon icon={Cancel01Icon} />
        </button>
      </div>
      <div className="doc">
        <h2>{doc.title}</h2>
        <p className="meta">{doc.meta}</p>
        {doc.alert && (
          <div className="doc-alert">
            <Icon icon={Alert02Icon} color="var(--crm-tag-rose-fg)" />
            {doc.alert}
          </div>
        )}
        {doc.bars && (
          <>
            <h3>Hours used against retainer</h3>
            <div className="doc-chart">
              {doc.bars.map((b) => {
                const over = b.used > b.limit;
                return (
                  <div key={b.name} className="bar-row">
                    <span className="name">{b.name}</span>
                    <span className="track" role="meter" aria-label={`${b.name} hours`} aria-valuenow={b.used} aria-valuemin={0} aria-valuemax={b.limit}>
                      <span className="fill" style={{ width: Math.min(b.used, 48) * PX_PER_HOUR }}>
                        <ShaderEffect className="bar-shader" shaders={STRIPES}>
                          <i className={over ? "over" : undefined} />
                        </ShaderEffect>
                      </span>
                      <span className={`limit${over ? " over" : ""}`} style={{ left: b.limit * PX_PER_HOUR }} />
                    </span>
                    <span className={`val${over ? " over" : ""}`}>
                      {b.used} / {b.limit} h
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
        {sections.map((s) => (
          <div key={s.heading} className="doc-section">
            <h3>{s.heading}</h3>
            {s.bullets.map((b) => (
              <div key={b} className="bullet">
                <span>•</span>
                <span>{b}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
}

/* ---------------- H10 search chats ---------------- */

type Hit = { key: string; icon: "hermes" | "note" | "ask"; title: string; sub: string; date?: string; run: () => void };

export function SearchChats({ chats, onChat, onCanvas, onAsk, onClose }: { chats: Chat[]; onChat: (id: string) => void; onCanvas: (chat: string, canvas: string) => void; onAsk: (q: string) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const term = q.trim();

  const groups = useMemo(() => {
    const has = (s: string) => s.toLowerCase().includes(term.toLowerCase());
    const chatHits: Hit[] = chats
      .filter((c) => !term || has(c.label) || has(c.title) || has(chatText(c)))
      .map((c) => ({
        key: `c-${c.id}`,
        icon: "hermes",
        title: c.label,
        sub: (term && snippet(chatText(c), term)) || chatText(c).slice(0, 90) + "…",
        date: c.date,
        run: () => onChat(c.id),
      }));
    const live = new Set(chats.map((c) => c.id));
    const canvasHits: Hit[] = CANVASES.filter((d) => live.has(d.chat) && (!term || has(d.title) || has(d.card))).map((d) => ({
      key: `d-${d.id}`,
      icon: "note",
      title: d.title,
      sub: d.searchSub,
      date: d.date,
      run: () => onCanvas(d.chat, d.id),
    }));
    const out: { title: string; hits: Hit[] }[] = [
      { title: "Chats", hits: chatHits.slice(0, term ? 4 : 5) },
      { title: "Canvases", hits: canvasHits.slice(0, 3) },
    ];
    if (term) out.push({ title: "Ask instead", hits: [{ key: "ask", icon: "ask", title: `Ask Hermes: “${term}”`, sub: "Search emails, files and records too", date: "↵", run: () => onAsk(term) }] });
    return out.filter((g) => g.hits.length);
  }, [chats, term, onChat, onCanvas, onAsk]);

  const flat = groups.flatMap((g) => g.hits);
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.hits.length, 0));

  useEffect(() => {
    listRef.current?.querySelector(".sc-row.active")?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <div className="cmd-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cmd search-chats" role="dialog" aria-modal="true" aria-label="Search chats">
        <div className="cmd-search sc-search">
          <Icon icon={Search02Icon} color="var(--crm-icon-muted)" />
          <input
            autoFocus
            value={q}
            placeholder="Search chats…"
            aria-label="Search chats"
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const n = flat.length;
                if (n) setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
              } else if (e.key === "Enter") {
                e.preventDefault();
                flat[Math.min(active, flat.length - 1)]?.run();
              }
            }}
          />
          <button className="sc-esc" onClick={onClose}>
            esc
          </button>
        </div>
        <div className="sc-list" ref={listRef}>
          {groups.map((g, gi) => (
            <div key={g.title} role="group" aria-label={g.title} style={{ display: "contents" }}>
              <div className="sc-label">{g.title}</div>
              {g.hits.map((h, hi) => {
                const i = starts[gi] + hi;
                return (
                  <button key={h.key} className={`sc-row${i === active ? " active" : ""}`} onMouseMove={() => i !== active && setActive(i)} onClick={h.run}>
                    {h.icon === "hermes" ? <HermesLogo size={16} /> : <Icon icon={h.icon === "note" ? NoteIcon : SparklesIcon} />}
                    <span className="text">
                      <span className="title">{h.title}</span>
                      <span className="sub">{h.sub}</span>
                    </span>
                    {h.date && <span className="date">{h.date}</span>}
                  </button>
                );
              })}
            </div>
          ))}
          {flat.length === 0 && <div className="cmd-empty">No chats match “{term}”.</div>}
        </div>
      </div>
    </div>
  );
}
