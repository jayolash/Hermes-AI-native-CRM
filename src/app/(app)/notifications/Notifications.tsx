"use client";

/*
 * Notifications (N01 inbox, N02 empty). A 440px list with filters and
 * groups, plus a detail pane with the same actions as the Daily Brief.
 */
import { useState } from "react";
import { DraftEditor } from "@/components/DraftEditor";
import type { IconSvgElement } from "@hugeicons/react";
import { AtIcon, Invoice01Icon, Mail01Icon, SparklesIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AskHermesButton, Breadcrumb, EmptyState, HermesLogo, Icon, type Hue } from "@/components/ui";

type Kind = "Approvals" | "Mentions" | "Hermes";
type Item = { id: string; kind: Kind; group: "Approvals" | "Updates"; title: string; sub: string; when: string; unread: boolean; icon: IconSvgElement; hue: Hue; body: string };

const initial: Item[] = [
  { id: "n1", kind: "Approvals", group: "Approvals", title: "Reply to Nan Yu · Notion", sub: "Draft ready to send", when: "8:02", unread: true, icon: Mail01Icon, hue: "blue", body: "Hi Nan,\n\nGreat to hear the team is happy with the launch page. We’re all set for 18 December.\n\nWould Thursday at 15:00 work for a quick status call?\n\nBest,\nJoseph" },
  { id: "n2", kind: "Approvals", group: "Approvals", title: "Send invoice #1051 to Framer", sub: "$900 overage for 6 hours", when: "7:40", unread: true, icon: Invoice01Icon, hue: "green", body: "Invoice #1051\n6 hours over retainer at $150/h\nTotal: $900\nDue: 30 days" },
  { id: "n3", kind: "Mentions", group: "Updates", title: "Ada mentioned you on Stripe", sub: "“@Joseph can you check the SOW before legal?”", when: "Yesterday", unread: true, icon: AtIcon, hue: "purple", body: "Ada Nwosu commented on Docs redesign · Stripe:\n\n“@Joseph can you check the SOW before legal?”" },
  { id: "n4", kind: "Hermes", group: "Updates", title: "Hermes moved “Security add-on” to Discovery", sub: "After Stripe’s reply on Sunday", when: "Yesterday", unread: false, icon: SparklesIcon, hue: "blue", body: "Hermes moved the deal after James Park replied: “Let’s scope the security add-on in January.”\n\nYou can undo this from the deal." },
];

export function Notifications() {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<"All" | Kind>("All");
  const [selectedId, setSelectedId] = useState<string | null>("n1");
  const [editing, setEditing] = useState(false);
  const visible = items.filter((i) => filter === "All" || i.kind === filter);
  const selected = items.find((i) => i.id === selectedId);

  const open = (id: string) => {
    setSelectedId(id);
    setItems((all) => all.map((i) => (i.id === id ? { ...i, unread: false } : i)));
  };
  const resolve = (id: string) => {
    const rest = items.filter((i) => i.id !== id);
    setItems(rest);
    setSelectedId(rest[0]?.id ?? null);
  };

  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Notifications" />
        <AskHermesButton />
      </div>
      {items.length === 0 ? (
        <EmptyState illustration="notifications" title="You’re all caught up" description="Approvals, mentions and Hermes updates show up here. Nothing needs you right now." />
      ) : (
        <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
          <div style={{ width: 440, flexShrink: 0, borderRight: "1px solid var(--crm-border-default)", display: "flex", flexDirection: "column" }}>
            <div className="header-bar" style={{ minHeight: 46 }}>
              <div className="tabs" role="tablist">
                {(["All", "Approvals", "Mentions", "Hermes"] as const).map((f) => (
                  <button key={f} className="tab" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)}>
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="page-scroll">
              {(["Approvals", "Updates"] as const).map((g) => {
                const rows = visible.filter((i) => i.group === g);
                if (!rows.length) return null;
                return (
                  <section key={g}>
                    <div className="day-label">{g}</div>
                    {rows.map((i) => (
                      <button
                        key={i.id}
                        className="list-row"
                        onClick={() => open(i.id)}
                        style={{
                          width: "100%",
                          border: 0,
                          borderBottom: "1px solid var(--crm-border-default)",
                          textAlign: "left",
                          cursor: "pointer",
                          background: selectedId === i.id ? "var(--crm-bg-row-selected)" : "transparent",
                        }}
                      >
                        <span className={`icon-tile tag-${i.hue}`} style={{ width: 28, height: 28, borderRadius: 8 }}>
                          <Icon icon={i.icon} color={`var(--crm-tag-${i.hue}-fg)`} />
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ display: "block", color: "var(--crm-text-heading)" }} className="truncate">
                            {i.title}
                          </span>
                          <span style={{ display: "block" }} className="t-caption t-secondary truncate">
                            {i.sub}
                          </span>
                        </span>
                        <span className="t-caption t-tertiary">{i.when}</span>
                        <span style={{ width: 6, height: 6, borderRadius: 3, background: i.unread ? "var(--crm-bg-accent)" : "transparent" }} aria-label={i.unread ? "Unread" : undefined} />
                      </button>
                    ))}
                  </section>
                );
              })}
            </div>
          </div>
          {selected && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
              <div className="panel-header" style={{ padding: "24px 32px 12px" }}>
                <h2>{selected.title}</h2>
                <span className="t-secondary">{selected.sub}</span>
              </div>
              <div className="panel-body" style={{ padding: "0 32px 24px" }}>
                <div className="section-block">
                  {editing ? (
                    <DraftEditor
                      value={selected.body}
                      onChange={(v) => setItems(items.map((x) => (x.id === selected.id ? { ...x, body: v } : x)))}
                      onDone={() => setEditing(false)}
                    />
                  ) : (
                    <div className="inner" style={{ whiteSpace: "pre-wrap" }}>
                      {selected.body}
                    </div>
                  )}
                </div>
              </div>
              <div className="panel-footer" style={{ padding: "12px 32px" }}>
                {selected.kind === "Approvals" ? (
                  <>
                    <button className="btn btn-secondary" onClick={() => resolve(selected.id)}>
                      Reject
                    </button>
                    <button className={`btn btn-subtle ${editing ? "is-on" : ""}`} onClick={() => setEditing(!editing)}>
                      <HermesLogo /> Edit with Hermes
                    </button>
                    <button className="btn btn-primary" onClick={() => resolve(selected.id)}>
                      <Icon icon={Tick02Icon} color="var(--crm-icon-on-inverse)" /> Approve and send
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
      )}
    </>
  );
}
