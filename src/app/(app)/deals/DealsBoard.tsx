"use client";

/*
 * Deals pipeline (C03-C07).
 * - Board of stage columns; drag a card to move it (C05).
 * - Hermes suggests stage moves inline (C04): "Move to Won" / "Not yet".
 * - At-risk deals get a red left edge, alert icon and red day count.
 * - Search, Filters (Hermes signals + Deal fields) and a Board / List toggle.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Add01Icon,
  Alert02Icon,
  ArrangeByLettersAZIcon,
  ArrowDown01Icon,
  Building03Icon,
  Calendar01Icon,
  Clock04Icon,
  Database01Icon,
  Dollar01Icon,
  Download01Icon,
  FilterHorizontalIcon,
  Flag02Icon,
  LayoutGridIcon,
  LeftToRightListBulletIcon,
  ListViewIcon,
  MoreHorizontalIcon,
  Search01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { AskHermesButton, Avatar, Breadcrumb, CompanyLogo, Icon, PersonPill, Tag } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { fullMoney, initialDeals, priorityHue, shortMoney, stages, type Deal, type Priority, type Stage } from "@/lib/data/deals";

export function DealsBoard() {
  const [deals, setDeals] = useState(initialDeals);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"board" | "list">("board");
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<Stage | null>(null);
  const [priorities, setPriorities] = useState<Set<Priority>>(new Set());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  const closeToast = useCallback(() => setToast(null), []);

  const visible = useMemo(
    () =>
      deals.filter(
        (d) =>
          (!query || `${d.title} ${d.account}`.toLowerCase().includes(query.toLowerCase())) &&
          (priorities.size === 0 || priorities.has(d.priority)),
      ),
    [deals, query, priorities],
  );

  const move = (id: string, to: Stage) => {
    const before = deals;
    const d = deals.find((x) => x.id === id)!;
    if (d.stage === to) return;
    setDeals(deals.map((x) => (x.id === id ? { ...x, stage: to, suggestion: undefined, days: 0 } : x)));
    setToast({ message: `Moved “${d.title}” to ${to}`, undo: () => setDeals(before) });
  };

  const dismissSuggestion = (id: string) => setDeals(deals.map((x) => (x.id === id ? { ...x, suggestion: undefined } : x)));

  const openValue = deals.filter((d) => d.stage !== "Won").reduce((s, d) => s + d.value, 0);
  const openCount = deals.filter((d) => d.stage !== "Won").length;

  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Deals" />
        <AskHermesButton />
      </div>
      <div className="header-bar">
        <div className="header-group">
          <button className="btn btn-secondary">
            <Icon icon={Database01Icon} /> Pipeline <Icon icon={ArrowDown01Icon} />
          </button>
          <button className="btn btn-secondary">
            <Icon icon={LeftToRightListBulletIcon} /> {shortMoney(openValue)} open · {openCount} deals <Icon icon={ArrowDown01Icon} />
          </button>
        </div>
        <div className="header-group tight">
          <button className="btn btn-secondary">
            <Icon icon={Download01Icon} /> Import
          </button>
          <button className="btn btn-primary">
            <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New deal
          </button>
        </div>
      </div>
      <div className="header-bar">
        <div className="header-group">
          <label className="search-field">
            <Icon icon={Search01Icon} color="var(--crm-icon-muted)" />
            <input placeholder="Search deals" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search deals" />
          </label>
          <button className="btn btn-secondary">
            <Icon icon={ArrangeByLettersAZIcon} /> Sort
          </button>
          <div style={{ position: "relative" }}>
            <button className="btn btn-secondary" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((o) => !o)}>
              <Icon icon={FilterHorizontalIcon} /> Filters{priorities.size ? ` · ${priorities.size}` : ""}
            </button>
            {filtersOpen && (
              <FiltersMenu
                priorities={priorities}
                onToggle={(p) =>
                  setPriorities((s) => {
                    const n = new Set(s);
                    if (n.has(p)) n.delete(p);
                    else n.add(p);
                    return n;
                  })
                }
                onClose={() => setFiltersOpen(false)}
              />
            )}
          </div>
          {(query || priorities.size > 0) && (
            <span className="t-secondary t-caption">
              {visible.length} of {deals.length} deals
            </span>
          )}
        </div>
        <div className="segmented" role="group" aria-label="View">
          <button aria-pressed={view === "board"} onClick={() => setView("board")}>
            <Icon icon={LayoutGridIcon} /> Board
          </button>
          <button aria-pressed={view === "list"} onClick={() => setView("list")}>
            <Icon icon={ListViewIcon} /> List
          </button>
        </div>
      </div>

      {view === "board" ? (
        <div className="board">
          {stages.map((stage, i) => {
            const inStage = visible.filter((d) => d.stage === stage);
            const total = inStage.reduce((s, d) => s + d.value, 0);
            return (
              <div
                key={stage}
                className={`board-col ${overStage === stage && dragId ? "drop-target" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStage(stage);
                }}
                onDragLeave={() => setOverStage((s) => (s === stage ? null : s))}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragId) move(dragId, stage);
                  setDragId(null);
                  setOverStage(null);
                }}
              >
                <div className="board-col-header">
                  <StageGlyph index={i} />
                  <span className="name">{stage}</span>
                  <span className="count-chip">{inStage.length}</span>
                  <span className="total">{shortMoney(total)}</span>
                  <button className="icon-btn icon-btn-sm" aria-label={`Add deal to ${stage}`}>
                    <Icon icon={Add01Icon} color="var(--crm-icon-muted)" />
                  </button>
                  <button className="icon-btn icon-btn-sm" aria-label={`${stage} options`}>
                    <Icon icon={MoreHorizontalIcon} color="var(--crm-icon-muted)" />
                  </button>
                </div>
                <div className="board-cards">
                  {inStage.map((d) => (
                    <DealCard
                      key={d.id}
                      deal={d}
                      dragging={dragId === d.id}
                      onDragStart={() => setDragId(d.id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverStage(null);
                      }}
                      onAccept={() => d.suggestion && move(d.id, d.suggestion.to)}
                      onDismiss={() => dismissSuggestion(d.id)}
                    />
                  ))}
                </div>
                <button className="add-slot">
                  <Icon icon={Add01Icon} color="var(--crm-icon-muted)" /> Add deal
                </button>
              </div>
            );
          })}
          <button className="add-stage">
            <Icon icon={Add01Icon} color="var(--crm-icon-muted)" />
            Add stage
          </button>
        </div>
      ) : (
        <DealsList deals={visible} />
      )}

      {toast && <Toast message={toast.message} onUndo={toast.undo} onClose={closeToast} />}
    </>
  );
}

function DealCard({
  deal: d,
  dragging,
  onDragStart,
  onDragEnd,
  onAccept,
  onDismiss,
}: {
  deal: Deal;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  return (
    <article
      className={`deal-card ${d.atRisk ? "at-risk" : ""} ${d.suggestion ? "suggested" : ""} ${dragging ? "dragging" : ""}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      aria-label={`${d.title}, ${d.account}, ${fullMoney(d.value)}`}
    >
      <div className="title">
        {d.atRisk && <Icon icon={Alert02Icon} color="var(--crm-text-danger)" />}
        <span className="truncate" style={{ flex: 1 }}>
          {d.title}
        </span>
        <Icon icon={MoreHorizontalIcon} color="var(--crm-icon-muted)" />
      </div>
      <div className="deal-props">
        <div className="deal-prop">
          <span className="k"><Icon icon={Building03Icon} size={12} color="var(--crm-icon-muted)" /> Account</span>
          <span className="v"><CompanyLogo name={d.account} colour={d.logo} /> {d.account}</span>
        </div>
        <div className="deal-prop">
          <span className="k"><Icon icon={Dollar01Icon} size={12} color="var(--crm-icon-muted)" /> Deal value</span>
          <Tag hue="green">{fullMoney(d.value)}</Tag>
        </div>
        <div className="deal-prop">
          <span className="k"><Icon icon={Flag02Icon} size={12} color="var(--crm-icon-muted)" /> Priority</span>
          <Tag hue={priorityHue[d.priority]}>{d.priority}</Tag>
        </div>
        <div className="deal-prop">
          <span className="k"><Icon icon={Calendar01Icon} size={12} color="var(--crm-icon-muted)" /> Close date</span>
          <span className="v">{d.close}</span>
        </div>
      </div>
      {d.suggestion ? (
        <div className="suggest-box">
          <span>
            <Icon icon={SparklesIcon} size={12} color="var(--crm-tag-blue-fg)" /> Move to {d.suggestion.to}? {d.suggestion.why}
          </span>
          <span style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-primary" onClick={onAccept}>
              Move to {d.suggestion.to}
            </button>
            <button className="btn btn-ghost" onClick={onDismiss}>
              Not yet
            </button>
          </span>
        </div>
      ) : (
        <div className={`next-step ${d.atRisk ? "risk" : ""}`}>
          <Icon icon={SparklesIcon} size={12} color={d.atRisk ? "var(--crm-tag-rose-fg)" : "var(--crm-icon-muted)"} />
          <span className="truncate">{d.next}</span>
        </div>
      )}
      <div className="deal-owner">
        <Avatar name={d.owner} />
        {d.owner}
        {d.days > 0 && (
          <span className={`days ${d.atRisk ? "risk" : ""}`}>
            <Icon icon={Clock04Icon} size={12} color={d.atRisk ? "var(--crm-text-danger)" : "var(--crm-icon-muted)"} />
            {d.days}d
          </span>
        )}
      </div>
    </article>
  );
}

/** Dashed ring for Lead, then a ring filling 25/50/75%, then a check for Won. */
function StageGlyph({ index }: { index: number }) {
  const c = "var(--crm-icon-default)";
  if (index === 0)
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <circle cx="7" cy="7" r="5.5" fill="none" stroke={c} strokeWidth="1.2" strokeDasharray="2 2" />
      </svg>
    );
  if (index === stages.length - 1)
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <circle cx="7" cy="7" r="5.5" fill="none" stroke="var(--crm-tag-green-fg)" strokeWidth="1.2" />
        <path d="M4.6 7.2l1.6 1.6 3.2-3.4" fill="none" stroke="var(--crm-tag-green-fg)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  const frac = index * 0.25;
  const angle = frac * 2 * Math.PI - Math.PI / 2;
  const x = 7 + 3.5 * Math.cos(angle);
  const y = 7 + 3.5 * Math.sin(angle);
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <circle cx="7" cy="7" r="5.5" fill="none" stroke={c} strokeWidth="1.2" />
      <path d={`M7 7 L7 3.5 A3.5 3.5 0 ${frac > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)} Z`} fill={c} />
    </svg>
  );
}

function FiltersMenu({ priorities, onToggle, onClose }: { priorities: Set<Priority>; onToggle: (p: Priority) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: MouseEvent) => !ref.current?.parentElement?.contains(e.target as Node) && onClose();
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [onClose]);
  return (
    <div ref={ref} className="menu" style={{ top: 34, left: 0, width: 240 }} role="menu">
      <div className="menu-label">Hermes signals</div>
      {(["High", "Medium", "Low"] as Priority[]).map((p) => (
        <label key={p} className="menu-item">
          <input type="checkbox" className="checkbox" checked={priorities.has(p)} onChange={() => onToggle(p)} />
          Priority: <Tag hue={priorityHue[p]}>{p}</Tag>
        </label>
      ))}
      <button className="menu-item">Deal health</button>
      <button className="menu-item">Last activity</button>
      <div className="menu-divider" />
      <div className="menu-label">Deal</div>
      {["Account", "Deal value", "Close date", "Assigned to"].map((f) => (
        <button key={f} className="menu-item">
          {f}
        </button>
      ))}
    </div>
  );
}

function DealsList({ deals }: { deals: Deal[] }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th style={{ width: 220 }}>Deal</th>
            <th style={{ width: 160 }}>Account</th>
            <th style={{ width: 130 }}>Stage</th>
            <th className="num" style={{ width: 120 }}>Value</th>
            <th style={{ width: 110 }}>Priority</th>
            <th style={{ width: 110 }}>Close date</th>
            <th style={{ width: 200 }}>Owner</th>
            <th style={{ width: 240 }}>Next step</th>
          </tr>
        </thead>
        <tbody>
          {deals.map((d) => (
            <tr key={d.id}>
              <td>{d.title}</td>
              <td>
                <span className="cell-account">
                  <CompanyLogo name={d.account} colour={d.logo} /> {d.account}
                </span>
              </td>
              <td>{d.stage}</td>
              <td className="num">
                <Tag hue="green">{fullMoney(d.value)}</Tag>
              </td>
              <td>
                <Tag hue={priorityHue[d.priority]}>{d.priority}</Tag>
              </td>
              <td>{d.close}</td>
              <td>
                <PersonPill name={d.owner} />
              </td>
              <td className="truncate" style={d.atRisk ? { color: "var(--crm-text-danger)" } : undefined}>
                {d.next}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
