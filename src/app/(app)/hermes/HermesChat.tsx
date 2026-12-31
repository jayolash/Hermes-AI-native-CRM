"use client";

/*
 * Hermes chat, matched to Figma H01–H14 (v2 for H04, H05, H07–H09):
 *  - H01/H02/H03 start screen with the composer's @ and / menus
 *  - H04 thinking, H05 answer, H07 approval card, H08 email review panel,
 *    H09 receipt with Undo, H06 canvas, H10 chat search, H11 missing source
 *  - H13 import with merges, H14 small change with Undo
 * The Chats list (H02–H11) sits on the left and hides while a side panel is
 * open (H06, H08). Answers are demo content from ./data until there is a backend.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Add01Icon, Alert02Icon, Calendar03Icon, Copy01Icon, Delete02Icon, MoreHorizontalIcon, NoteIcon, SentIcon } from "@hugeicons/core-free-icons";
import { Composer } from "@/components/Composer";
import { Toast } from "@/components/Toast";
import { usePopover } from "@/components/Overlay";
import { HermesLogo, Icon } from "@/components/ui";
import { rewriteDraft } from "@/components/DraftEditor";
import { accounts } from "@/lib/data/accounts";
import { addTask, removeTask } from "@/lib/store/tasks";
import { ApprovalReply, ImportPanel, ImportReply, ReviewPanel, TaskReply, type ImportPart } from "./Approvals";
import { canvasById, draftApprovals, isThinking, seedChats, thoughtOf, UNDO_MS, type ApprovalItem, type Chat, type ImportParts, type Reply, type Turn } from "./data";
import { AttentionReply, CanvasPanel, ChatHistory, HermesName, SearchChats, TextReply } from "./parts";
import { parseTask } from "./task";
import { Thinking } from "./Thinking";

// H01 suggestion cards: icon, title, one line on what Hermes will do.
const suggestions = [
  { icon: Calendar03Icon, title: "Prep me for today", sub: "Meetings, approvals and who to reply to first" },
  { icon: Alert02Icon, title: "Who needs attention?", sub: "Clients and deals that have gone quiet" },
  { icon: NoteIcon, title: "Draft my weekly report", sub: "A client-ready summary of this week’s work" },
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

const IS_IMPORT = /\bimport\b/i;
const IS_DELETE = /\b(?:delete|erase|trash)\b/i;

/** Only a person can delete, so Hermes says so and links to where you can. */
function cannotDelete(q: string): Reply {
  const a = accounts.find((x) => new RegExp(`\\b${x.name}\\b`, "i").test(q));
  return {
    kind: "text",
    text: `I can’t delete records or emails. Only a person can do that, and nothing has changed. ${a ? `To delete ${a.name}, open it and choose Delete account from the ··· menu.` : "Open the record and choose Delete from its ··· menu."}`,
    sources: [a ? { label: a.name, icon: "note", href: `/accounts?open=${a.id}` } : { label: "Accounts", icon: "note", href: "/accounts" }],
  };
}

/** The demo answer for a new question. */
function replyFor(q: string, files: string[] = []): Reply {
  const task = parseTask(q);
  if (task) return { kind: "task", task };
  if (IS_DELETE.test(q)) return cannotDelete(q);
  if (IS_IMPORT.test(q))
    return files.length
      ? { kind: "import", file: files[0], parts: { add: true, merge: true, assign: true }, skipped: [], state: "waiting", step: 0 }
      : { kind: "text", text: "Attach the file with the + button and ask again. I’ll look for people you already have before anything is added." };
  if (/draft repl/i.test(q)) return { kind: "approval", items: draftApprovals(), state: "waiting", step: 0 };
  if (/report|weekly/i.test(q)) return { kind: "canvas", text: "Here’s the draft. I used 42 logged hours, 9 Slack threads and 3 meetings. Framer is over its hours, so I flagged it at the top.", canvas: "weekly", pills: ["Make it shorter for the client", "Add next week’s plan"] };
  if (/proposal/i.test(q)) return { kind: "text", text: "Here’s v2: the proposal covers the launch page, two landing pages and a monthly retainer of $8,500. The first invoice goes out on 5 Jan.", canvas: "notion-proposal" };
  return { kind: "attention", step: 0 };
}

const label = (q: string) => (q.length > 40 ? q.slice(0, 40).trimEnd() + "…" : q);

/** A new chat, named after what it does where that's clear (H13, H14). */
function newChat(id: string, q: string, files: string[]): Chat {
  const reply = replyFor(q, files);
  const title = reply.kind === "task" ? reply.task.chat : reply.kind === "import" ? (reply.file === "leads-q4.csv" ? "Import Q4 leads" : `Import ${reply.file}`) : q;
  return { id, label: label(title), title, group: "Today", date: "Today", turns: [{ id: "t1", q, files, reply }] };
}

/** Puts a task Hermes just made on the Daily Brief's list. */
const taskId = (chatId: string, turnId: string, title: string) => `${chatId}-${turnId}-${title}`;
function saveTask(chatId: string, turnId: string, reply: Reply) {
  if (reply.kind === "task") addTask({ id: taskId(chatId, turnId, reply.task.title), label: reply.task.title, due: reply.task.due });
}

/** Sent less than 10 seconds ago, so it can still be taken back. */
const canUndo = (i: ApprovalItem) => i.status === "sent" && (i.sentAt ?? 0) + UNDO_MS > Date.now();
const takeBack = (i: ApprovalItem): ApprovalItem => ({ ...i, status: "waiting", sentAt: undefined });
const timestamp = () => Date.now();

type Side = { kind: "canvas"; id: string } | { kind: "review"; turn: string; item: string } | { kind: "import"; turn: string; part: ImportPart } | null;
type CanvasState = { short: boolean; plan: boolean; sent: boolean };
type ToastState = { message: string; undo?: () => void; duration?: number } | null;

/** `initialQuestion` starts the chat already asked, e.g. "Try it" on a skill (/hermes?ask=…). */
export function HermesChat({ initialQuestion }: { initialQuestion?: string } = {}) {
  const router = useRouter();
  const [chats, setChats] = useState<Chat[]>(() => {
    const seed = seedChats();
    if (!initialQuestion) return seed;
    // A link can't carry a file, so an import link opens with the sample file from Figma.
    return [newChat("new-1", initialQuestion, IS_IMPORT.test(initialQuestion) ? ["leads-q4.csv"] : []), ...seed];
  });
  const [selected, setSelected] = useState<string | null>(initialQuestion ? "new-1" : null);
  const [side, setSide] = useState<Side>(null);
  const [searching, setSearching] = useState(false);
  const [canvases, setCanvases] = useState<Record<string, CanvasState>>({});
  // Rendered on the client only, so the server and browser clocks can't disagree.
  const [hello, setHello] = useState("Hello");
  const [toast, setToast] = useState<ToastState>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const say = useCallback((message: string, undo?: () => void, duration?: number) => setToast({ message, undo, duration }), []);
  const more = usePopover();
  const threadRef = useRef<HTMLDivElement>(null);
  const nextChat = useRef(2);

  const chat = chats.find((c) => c.id === selected) ?? null;
  const last = chat?.turns[chat.turns.length - 1];
  const working = isThinking(last?.reply);
  const lastId = last?.id;

  useEffect(() => {
    const id = requestAnimationFrame(() => setHello(greeting()));
    return () => cancelAnimationFrame(id);
  }, []);

  // A task asked for in the link (/hermes?ask=Remind me…) is added once the page is open.
  useEffect(() => {
    if (initialQuestion) saveTask("new-1", "t1", replyFor(initialQuestion));
  }, [initialQuestion]);

  /* ---------- state helpers ---------- */
  const patchChat = useCallback((id: string, f: (c: Chat) => Chat) => setChats((cs) => cs.map((c) => (c.id === id ? f(c) : c))), []);
  const patchTurn = useCallback(
    (chatId: string, turnId: string, f: (r: Reply) => Reply) => patchChat(chatId, (c) => ({ ...c, turns: c.turns.map((t) => (t.id === turnId ? { ...t, reply: f(t.reply) } : t)) })),
    [patchChat],
  );
  const addTurn = (c: Chat, q: string, reply: Reply, files: string[] = []) => {
    const id = `t${c.turns.length + 1}`;
    patchChat(c.id, (x) => ({ ...x, turns: [...x.turns, { id, q, files, reply }] }));
    saveTask(c.id, id, reply);
  };

  // H04: one step every 0.9s until the answer is ready.
  useEffect(() => {
    if (!working || !chat || !last) return;
    const t = setTimeout(() => patchTurn(chat.id, last.id, (r) => ("step" in r ? { ...r, step: r.step + 1 } : r)), 900);
    return () => clearTimeout(t);
  }, [working, chat, last, patchTurn]);

  // The newest question scrolls to the top of the thread (H07, H09).
  useEffect(() => {
    const el = threadRef.current;
    const turn = el?.querySelector<HTMLElement>(".chat-turn:last-child");
    if (el && turn) el.scrollTop += turn.getBoundingClientRect().top - el.getBoundingClientRect().top - 32;
  }, [selected, lastId]);

  /* ---------- actions ---------- */
  const startChat = (q: string, files: string[] = []) => {
    const id = `new-${nextChat.current++}`;
    const c = newChat(id, q, files);
    setChats((cs) => [c, ...cs]);
    saveTask(id, "t1", c.turns[0].reply);
    setSelected(id);
    setSide(null);
  };

  const ask = (q: string, files: string[] = []) => {
    if (!chat) return startChat(q, files);
    if (side?.kind === "review") return changeDraft(side.turn, side.item, q);
    const open = side?.kind === "canvas" ? side.id : null;
    if (open && chat.turns.some((t) => t.reply.kind === "canvas" && t.reply.canvas === open)) return pill(q);
    addTurn(chat, q, replyFor(q, files), files);
    setSide(null);
  };

  // H08: with a draft open, the composer changes that draft.
  const changeDraft = (turnId: string, id: string, q: string) => {
    const before = snapshot(turnId)?.items.find((i) => i.id === id);
    if (!before || before.status !== "waiting") return say("This email can’t be changed any more");
    const put = (body: string[]) => setItems(turnId, (items) => items.map((i) => (i.id === id ? { ...i, body } : i)));
    put(rewriteDraft(before.body.join("\n\n"), q).split("\n\n"));
    say("Draft updated", () => put(before.body));
  };

  const select = (id: string | null) => {
    setSelected(id);
    setSide(null);
    setSearching(false);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      say("Link to this chat copied");
    } catch {
      say(window.location.href);
    }
  };

  const deleteChat = () => {
    if (!chat) return;
    const index = chats.indexOf(chat);
    setChats((cs) => cs.filter((c) => c.id !== chat.id));
    select(null);
    say("Chat deleted", () => {
      setChats((cs) => [...cs.slice(0, index), chat, ...cs.slice(index)]);
      setSelected(chat.id);
    });
  };

  // H05 → H07: "Draft replies for all 3" asks Hermes in the same chat.
  const draft = (turn: Turn) => {
    if (!chat) return;
    patchTurn(chat.id, turn.id, (r) => (r.kind === "attention" ? { ...r, drafted: true } : r));
    addTurn(chat, "Draft replies for all 3", { kind: "approval", items: draftApprovals(), state: "waiting", step: 0 });
  };

  const setItems = (turnId: string, f: (items: ApprovalItem[]) => ApprovalItem[], state?: "waiting" | "done" | "rejected") =>
    chat && patchTurn(chat.id, turnId, (r) => (r.kind === "approval" ? { ...r, items: f(r.items), state: state ?? r.state } : r));

  const snapshot = (turnId: string) => {
    const r = chat?.turns.find((t) => t.id === turnId)?.reply;
    return r?.kind === "approval" ? r : null;
  };

  const restore = (chatId: string, turnId: string, before: Extract<Reply, { kind: "approval" }>) => () => patchTurn(chatId, turnId, () => before);

  // H07 → H09: "Send 3 now" sends every ticked draft. The receipt holds the Undo.
  const sendAll = (turnId: string) => {
    const sentAt = timestamp();
    setItems(turnId, (items) => items.map((i) => (i.status !== "waiting" ? i : i.checked ? { ...i, status: "sent", sentAt } : { ...i, status: "discarded" })), "done");
    setSide(null);
    setToast(null);
  };

  const reject = (turnId: string) => {
    const before = snapshot(turnId);
    if (!chat || !before) return;
    // Anything already sent keeps its receipt; only the waiting ones are dropped.
    const some = before.items.some((i) => i.status === "sent" || i.status === "saved");
    if (some) setItems(turnId, (items) => items.map((i) => (i.status === "waiting" ? { ...i, status: "discarded" } : i)), "done");
    else setItems(turnId, (items) => items, "rejected");
    setSide(null);
    say(some ? "The rest won’t be sent" : "Nothing was sent", restore(chat.id, turnId, before));
  };

  // H09: "Undo send" takes back what is still inside its 10 seconds.
  const undoSend = (turnId: string, id?: string) => {
    const back = snapshot(turnId)?.items.filter((i) => canUndo(i) && (!id || i.id === id)) ?? [];
    if (!back.length) return say("Too late to undo. The email has gone");
    setItems(turnId, (items) => items.map((i) => (back.some((b) => b.id === i.id) ? takeBack(i) : i)), "waiting");
    say(back.length === 1 ? "Email not sent. It’s waiting for you again" : `${back.length} emails not sent. They’re waiting for you again`);
  };

  // H08: act on one draft, then move to the next one still waiting.
  const actOn = (turnId: string, id: string, status: "sent" | "saved" | "discarded", message: string) => {
    const before = snapshot(turnId);
    if (!chat || !before) return;
    const items = before.items.map((i) => (i.id === id ? { ...i, status, sentAt: status === "sent" ? timestamp() : undefined } : i));
    const waiting = items.filter((i) => i.status === "waiting");
    const state = waiting.length ? "waiting" : items.some((i) => i.status === "sent" || i.status === "saved") ? "done" : "rejected";
    setItems(turnId, () => items, state);
    const order = before.items.filter((i) => i.status !== "discarded");
    const next = order.slice(order.findIndex((i) => i.id === id) + 1).find((i) => i.status === "waiting") ?? waiting[0];
    setSide(next ? { kind: "review", turn: turnId, item: next.id } : null);
    // The receipt has its own Undo, so the last send shows no toast.
    if (status === "sent" && state === "done") return setToast(null);
    say(
      message,
      status === "sent"
        ? () => {
            setItems(turnId, (now) => now.map((i) => (i.id === id && canUndo(i) ? takeBack(i) : i)), "waiting");
            setSide({ kind: "review", turn: turnId, item: id });
          }
        : () => {
            setItems(turnId, (now) => now.map((i) => (i.id === id ? takeBack(i) : i)), "waiting");
            setSide({ kind: "review", turn: turnId, item: id });
          },
      status === "sent" ? UNDO_MS : undefined,
    );
  };

  /* H13: import. Merging can't be undone, so it is only possible from the panel. */
  type ImportR = Extract<Reply, { kind: "import" }>;
  const patchImport = (turnId: string, f: (r: ImportR) => ImportR) => chat && patchTurn(chat.id, turnId, (r) => (r.kind === "import" ? f(r) : r));
  const runImport = (turnId: string, parts: ImportParts) => {
    const at = timestamp();
    patchImport(turnId, (r) => ({ ...r, parts, state: "done", at }));
    setSide(null);
  };
  const cancelImport = (turnId: string) => {
    patchImport(turnId, (r) => ({ ...r, state: "rejected" }));
    setSide(null);
    say("Nothing was imported", () => patchImport(turnId, (r) => ({ ...r, state: "waiting" })));
  };

  // H06 follow-ups: change the open canvas and say what changed.
  const pill = (p: string) => {
    if (!chat) return;
    const turn = [...chat.turns].reverse().find((t) => t.reply.kind === "canvas");
    if (!turn || turn.reply.kind !== "canvas") return;
    const id = turn.reply.canvas;
    const cur = canvases[id] ?? { short: false, plan: false, sent: false };
    const shorter = /short/i.test(p);
    const plan = /plan|next week/i.test(p);
    setCanvases({ ...canvases, [id]: { ...cur, short: cur.short || shorter, plan: cur.plan || plan } });
    patchTurn(chat.id, turn.id, (r) => (r.kind === "canvas" ? { ...r, pills: (r.pills ?? []).filter((x) => x !== p) } : r));
    const text = shorter
      ? "Done. I cut the highlights to one line each so it reads in under a minute."
      : plan
        ? "Added a Next week section with what’s planned for Notion, Framer and Linear."
        : "Updated the report. The changes are in the canvas.";
    addTurn(chat, p, { kind: "text", text, canvas: id });
    setSide({ kind: "canvas", id });
  };

  const sendCanvas = (id: string) => {
    const cur = canvases[id] ?? { short: false, plan: false, sent: false };
    setCanvases({ ...canvases, [id]: { ...cur, sent: true } });
    const doc = canvasById(id);
    say(doc.bars ? "Report sent to 4 clients" : `${doc.title} sent`, () => setCanvases((c) => ({ ...c, [id]: { ...cur, sent: false } })));
  };

  /* ---------- render ---------- */
  const reviewTurn = side?.kind === "review" ? chat?.turns.find((t) => t.id === side.turn) : undefined;
  const reviewItems = reviewTurn?.reply.kind === "approval" ? reviewTurn.reply.items : null;
  const importTurn = side?.kind === "import" ? chat?.turns.find((t) => t.id === side.turn) : undefined;
  const canvasDoc = side?.kind === "canvas" ? canvasById(side.id) : null;
  const canvasSt = canvasDoc ? (canvases[canvasDoc.id] ?? { short: false, plan: false, sent: false }) : null;

  const composerPlaceholder =
    side?.kind === "review" ? "Ask Hermes to change this email…" : side?.kind === "canvas" ? "Ask for changes to the report…" : "Ask a follow-up…";

  const renderReply = (t: Turn) => {
    const r = t.reply;
    const thought = thoughtOf(r);
    // H08 and H09 leave the thinking line out: by then the work is the point.
    const showThinking = "step" in r && thought && !(side?.kind === "review" && side.turn === t.id) && !("state" in r && r.state !== "waiting");
    const thinking = showThinking && <Thinking thought={thought} state={r} update={(p) => chat && patchTurn(chat.id, t.id, (x) => ("step" in x ? { ...x, ...p } : x))} />;
    if ("step" in r && (isThinking(r) || r.stopped)) return thinking;
    const go = (href: string) => router.push(href);
    if (r.kind === "attention")
      return (
        <>
          {thinking}
          <AttentionReply reply={r} update={(p) => chat && patchTurn(chat.id, t.id, (x) => (x.kind === "attention" ? { ...x, ...p } : x))} onDraft={() => draft(t)} go={go} say={say} />
        </>
      );
    if (r.kind === "approval")
      return (
        <>
          {thinking}
          <ApprovalReply
            reply={r}
            reviewing={side?.kind === "review" && side.turn === t.id ? side.item : null}
            onToggle={(id) => setItems(t.id, (items) => items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)))}
            onReview={(id) => setSide({ kind: "review", turn: t.id, item: id })}
            onSend={() => sendAll(t.id)}
            onReject={() => reject(t.id)}
            onUndo={() => undoSend(t.id)}
            go={go}
          />
        </>
      );
    if (r.kind === "import")
      return (
        <>
          {thinking}
          <ImportReply
            reply={r}
            reviewing={side?.kind === "import" && side.turn === t.id}
            onToggle={(part) => patchImport(t.id, (x) => ({ ...x, parts: { ...x.parts, [part]: !x.parts[part] } }))}
            onReview={(part) => setSide({ kind: "import", turn: t.id, part })}
            onImport={(parts) => runImport(t.id, parts)}
            onCancel={() => cancelImport(t.id)}
            onUndo={() => patchImport(t.id, (x) => ({ ...x, state: "undone" }))}
          />
        </>
      );
    if (r.kind === "task")
      return (
        <TaskReply
          reply={r}
          onUndo={() => {
            if (!chat) return;
            removeTask(taskId(chat.id, t.id, r.task.title));
            patchTurn(chat.id, t.id, (x) => (x.kind === "task" ? { ...x, undone: true } : x));
          }}
          go={go}
        />
      );
    const doc = r.canvas ? canvasById(r.canvas) : undefined;
    return (
      <TextReply
        text={r.text}
        sources={r.kind === "text" ? r.sources : undefined}
        canvas={doc}
        canvasOpen={side?.kind === "canvas" && side.id === r.canvas}
        pills={r.kind === "canvas" ? r.pills : undefined}
        onCanvas={() => doc && setSide(side?.kind === "canvas" && side.id === doc.id ? null : { kind: "canvas", id: doc.id })}
        onPill={pill}
        go={(href) => router.push(href)}
      />
    );
  };

  return (
    <div className={`hermes-page${side ? " has-side" : ""}`}>
      {!side && <ChatHistory chats={chats} selected={selected} onSelect={select} onNew={() => select(null)} onSearch={() => setSearching(true)} />}

      <div className="chat-main">
        <div className="header-bar chat-header">
          <span className="t-label truncate" style={{ fontWeight: 500, color: "var(--crm-text-heading)" }}>
            {chat ? chat.title : "New chat"}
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
                  <button
                    className="menu-item"
                    role="menuitem"
                    onClick={() => {
                      more.setOpen(false);
                      select(null);
                    }}
                  >
                    <Icon icon={Add01Icon} /> New chat
                  </button>
                  <button
                    className="menu-item"
                    role="menuitem"
                    onClick={() => {
                      more.setOpen(false);
                      share();
                    }}
                  >
                    <Icon icon={Copy01Icon} /> Copy link
                  </button>
                  <div className="menu-divider" />
                  <button
                    className="menu-item danger"
                    role="menuitem"
                    disabled={!chat}
                    onClick={() => {
                      more.setOpen(false);
                      deleteChat();
                    }}
                  >
                    <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete chat
                  </button>
                </div>
              )}
            </span>
          </div>
        </div>

        {!chat ? (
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
            <div className="chat-thread" ref={threadRef}>
              <div className="chat-column">
                {chat.turns.map((t) => (
                  <div key={t.id} className="chat-turn">
                    <div className="user-message">
                      {t.files?.map((f) => (
                        <span key={f} className="prop-chip">
                          <Icon icon={NoteIcon} /> {f}
                        </span>
                      ))}
                      <div className="bubble-user">{t.q}</div>
                    </div>
                    <div className="hm-message">
                      <HermesName />
                      {renderReply(t)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="chat-footer">
              <div className="chat-footer-inner">
                <Composer
                  key={chat.id}
                  placeholder={composerPlaceholder}
                  working={working}
                  onStop={() => chat && last && patchTurn(chat.id, last.id, (r) => ("step" in r ? { ...r, stopped: true } : r))}
                  onSend={ask}
                  banner={
                    chat.missing && (
                      <>
                        <HermesLogo size={16} />
                        <span className="text">{chat.missing.text}</span>
                        <Link className="btn btn-secondary" href={`/settings/connections?connect=${encodeURIComponent(chat.missing.connect)}`}>
                          Grant access
                        </Link>
                      </>
                    )
                  }
                />
              </div>
              <span className="t-caption t-tertiary">Hermes can make mistakes. Check important details.</span>
            </div>
          </>
        )}
        {toast && <Toast message={toast.message} onUndo={toast.undo} duration={toast.duration} onClose={closeToast} />}
      </div>

      {side?.kind === "review" && reviewTurn && reviewItems && (
        <ReviewPanel
          items={reviewItems}
          id={side.item}
          onNav={(id) => setSide({ kind: "review", turn: reviewTurn.id, item: id })}
          onClose={() => setSide(null)}
          onDiscard={(id) => actOn(reviewTurn.id, id, "discarded", "Draft discarded")}
          onSave={(id) => actOn(reviewTurn.id, id, "saved", "Saved to your Gmail drafts")}
          onSend={(id) => actOn(reviewTurn.id, id, "sent", `Sent to ${reviewItems.find((i) => i.id === id)?.to}`)}
          onUndo={(id) => undoSend(reviewTurn.id, id)}
        />
      )}
      {side?.kind === "import" && importTurn?.reply.kind === "import" && (
        <ImportPanel
          reply={importTurn.reply}
          part={side.part}
          onNav={(part) => setSide({ kind: "import", turn: importTurn.id, part })}
          onClose={() => setSide(null)}
          onSkip={(id) => patchImport(importTurn.id, (x) => ({ ...x, skipped: x.skipped.includes(id) ? x.skipped.filter((s) => s !== id) : [...x.skipped, id] }))}
          onImport={(parts) => runImport(importTurn.id, parts)}
          onCancel={() => cancelImport(importTurn.id)}
        />
      )}
      {canvasDoc && canvasSt && (
        <CanvasPanel doc={canvasDoc} short={canvasSt.short} plan={canvasSt.plan} sent={canvasSt.sent} onClose={() => setSide(null)} onSend={() => sendCanvas(canvasDoc.id)} say={say} />
      )}

      {searching && (
        <SearchChats
          chats={chats}
          onChat={(id) => select(id)}
          onCanvas={(c, id) => {
            select(c);
            setSide({ kind: "canvas", id });
          }}
          onAsk={(q) => {
            setSearching(false);
            startChat(q);
          }}
          onClose={() => setSearching(false)}
        />
      )}
    </div>
  );
}
