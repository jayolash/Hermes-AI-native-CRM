"use client";

/*
 * Deals pipeline (C03-C07).
 * - Board of stage columns; drag a card to move it (C05).
 * - Hermes suggests stage moves inline (C04): "Move to Won" / "Not yet".
 * - At-risk deals sit in a rose frame headed "This deal is at risk", with a red day count.
 * - Search, Sort, cascading Filters (Hermes signals + Deal fields) and a Board / List toggle.
 * - New deal, Import CSV, per-stage menus and Add stage.
 */
import { useCallback, useEffect, useMemo, useState, type DragEvent } from "react";
import Link from "next/link";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  Alert02Icon,
  ArrowDown01Icon,
  ArrowDown03Icon,
  Building03Icon,
  Calendar01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Clock04Icon,
  Delete02Icon,
  Dollar01Icon,
  DollarCircleIcon,
  Download01Icon,
  Flag02Icon,
  Layout3ColumnIcon,
  LeftToRightListBulletIcon,
  ListViewIcon,
  Menu06Icon,
  MoreHorizontalIcon,
  Search02Icon,
  SparklesIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { AskHermesButton, Avatar, Breadcrumb, CompanyLogo, HermesLogo, Icon, PersonPill, Tag } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { Modal, usePopover } from "@/components/Overlay";
import { CascadeFilterButton, SortButton, applyFilters, applySorts, type Field, type Filter, type Sort } from "@/components/TableControls";
import { currentUser, initialAccounts } from "@/lib/data/accounts";
import { useAccounts } from "@/lib/store/accounts";
import { OWNERS } from "../accounts/AccountParts";
import { download, parseCsv } from "../accounts/AccountModals";

const accountIdFor = (name: string) => initialAccounts.find((a) => a.name === name)?.id;
import { fullMoney, initialDeals, priorityHue, shortMoney, stages, type Deal, type Priority, type Stage } from "@/lib/data/deals";

/* Fields used by Sort and the cascading Filters menu (C07). */
const health = (d: Deal) => (d.atRisk ? "At risk" : d.days >= 30 ? "Stalled" : "Healthy");
const activity = (d: Deal) => (d.days === 0 ? "Today" : d.days <= 7 ? "This week" : d.days <= 14 ? "Last 2 weeks" : "14+ days ago");
const valueBand = (d: Deal) => (d.value < 20000 ? "Under $20k" : d.value <= 50000 ? "$20k–$50k" : "Over $50k");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_NAME: Record<string, string> = { Dec: "December", Jan: "January", Feb: "February", Mar: "March" };
// Pipeline runs Dec 2026 → early 2027, so December sorts first.
const closeOrder = (d: Deal) => {
  const [m, day] = d.close.split(" ");
  const i = MONTHS.indexOf(m);
  return i < 0 ? 9999 : (i === 11 ? -1 : i) * 100 + Number(day);
};
const closeMonth = (d: Deal) => MONTH_NAME[d.close.split(" ")[0]] ?? "Later";
const PRIORITY_RANK: Record<Priority, number> = { High: 3, Medium: 2, Low: 1 };

const DEAL_FIELDS: Field<Deal>[] = [
  { key: "priority", label: "Priority", icon: Flag02Icon, type: "enum", group: "Hermes signals", options: ["High", "Medium", "Low"], get: (d) => d.priority, num: (d) => PRIORITY_RANK[d.priority] },
  {
    key: "health",
    label: "Deal health",
    icon: Alert02Icon,
    type: "enum",
    group: "Hermes signals",
    options: ["Healthy", "At risk", "Stalled"],
    hints: { Healthy: "Replies and meetings on track", "At risk": "No reply or meeting in 14+ days", Stalled: "Same stage for 30+ days" },
    dots: { Healthy: "var(--crm-tag-green-fg)", "At risk": "var(--crm-text-danger)", Stalled: "var(--crm-icon-muted)" },
    note: "Hermes scores health from email and meetings",
    get: health,
  },
  { key: "activity", label: "Last activity", icon: Clock04Icon, type: "enum", group: "Hermes signals", options: ["Today", "This week", "Last 2 weeks", "14+ days ago"], get: activity },
  { key: "account", label: "Account", icon: Building03Icon, type: "enum", group: "Deal", get: (d) => d.account },
  { key: "value", label: "Deal value", icon: Dollar01Icon, type: "enum", group: "Deal", options: ["Under $20k", "$20k–$50k", "Over $50k"], get: valueBand, num: (d) => d.value },
  { key: "close", label: "Close date", icon: Calendar01Icon, type: "enum", group: "Deal", options: ["December", "January", "February", "Later"], get: closeMonth, num: closeOrder },
  { key: "owner", label: "Assigned to", icon: UserIcon, type: "enum", group: "Deal", get: (d) => d.owner },
];
const SORT_FIELDS: Field<Deal>[] = [
  { key: "title", label: "Deal name", icon: LeftToRightListBulletIcon, type: "text", get: (d) => d.title },
  { key: "value", label: "Deal value", icon: Dollar01Icon, type: "number", get: (d) => d.value },
  { key: "close", label: "Close date", icon: Calendar01Icon, type: "number", get: closeOrder },
  { key: "priority", label: "Priority", icon: Flag02Icon, type: "number", get: (d) => PRIORITY_RANK[d.priority] },
  { key: "days", label: "Days in stage", icon: Clock04Icon, type: "number", get: (d) => d.days },
  { key: "account", label: "Account", icon: Building03Icon, type: "text", get: (d) => d.account },
];

const VIEWS = [
  { id: "all", label: "Pipeline", test: () => true },
  { id: "mine", label: "My deals", test: (d: Deal) => d.owner === currentUser },
  { id: "risk", label: "At risk", test: (d: Deal) => d.atRisk === true },
  { id: "won", label: "Won", test: (d: Deal) => d.stage === "Won" },
];

export function DealsBoard() {
  const [deals, setDeals] = useState(initialDeals);
  const [cols, setCols] = useState<string[]>([...stages]);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"board" | "list">("board");
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [sorts, setSorts] = useState<Sort[]>([]);
  const [viewId, setViewId] = useState("all");
  const [modal, setModal] = useState<{ kind: "new"; stage: string } | { kind: "import" } | null>(null);
  const [addingStage, setAddingStage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);

  const closeToast = useCallback(() => setToast(null), []);
  const pipeline = VIEWS.find((v) => v.id === viewId)!;

  const visible = useMemo(() => {
    const q = query.toLowerCase();
    const base = deals.filter((d) => pipeline.test(d) && (!q || `${d.title} ${d.account}`.toLowerCase().includes(q)));
    return applySorts(applyFilters(base, DEAL_FIELDS, filters), SORT_FIELDS, sorts);
  }, [deals, query, filters, sorts, pipeline]);

  const move = (id: string, to: string) => {
    const before = deals;
    const d = deals.find((x) => x.id === id)!;
    if (d.stage === to) return;
    setDeals(deals.map((x) => (x.id === id ? { ...x, stage: to as Stage, suggestion: undefined, days: 0 } : x)));
    setToast({ message: `Moved “${d.title}” to ${to}`, undo: () => setDeals(before) });
  };
  const remove = (id: string) => {
    const before = deals;
    const d = deals.find((x) => x.id === id)!;
    setDeals(deals.filter((x) => x.id !== id));
    setToast({ message: `Deleted “${d.title}”`, undo: () => setDeals(before) });
  };

  // C03 is the board at rest; C04 shows Hermes noticing a signed SOW. The
  // suggestion arrives a moment after the board opens, so both frames hold.
  const [suggestReady, setSuggestReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSuggestReady(true), 2500);
    return () => clearTimeout(t);
  }, []);

  // Figma C03: "$369k open · 10 deals" totals every deal on the board.
  const openValue = deals.reduce((s, d) => s + d.value, 0);
  const narrowed = query || filters.length > 0 || viewId !== "all";

  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Deals" />
        <AskHermesButton />
      </div>
      <div className="header-bar">
        <div className="header-group">
          <MenuButton icon="accounts" label={pipeline.label}>
            {(close) => (
              <>
                <div className="menu-label">Views</div>
                {VIEWS.map((v) => (
                  <button key={v.id} className="menu-item" role="menuitem" data-active={v.id === viewId} onClick={() => (setViewId(v.id), close())}>
                    <span style={{ flex: 1 }}>{v.label}</span>
                    <span className="t-secondary">{deals.filter(v.test).length}</span>
                  </button>
                ))}
              </>
            )}
          </MenuButton>
          <MenuButton icon={Menu06Icon} label={`${shortMoney(openValue)} open · ${deals.length} deals`}>
            {() => (
              <>
                <div className="menu-label">By stage</div>
                {cols.map((s) => {
                  const inS = deals.filter((d) => d.stage === s);
                  return (
                    <div key={s} className="menu-item static">
                      <span style={{ flex: 1 }}>{s}</span>
                      <span className="t-secondary">
                        {inS.length} · {shortMoney(inS.reduce((n, d) => n + d.value, 0))}
                      </span>
                    </div>
                  );
                })}
              </>
            )}
          </MenuButton>
        </div>
        <div className="header-group tight">
          <button className="btn btn-secondary" onClick={() => setModal({ kind: "import" })}>
            <Icon icon={ArrowDown03Icon} /> Import
          </button>
          <button className="btn btn-primary" onClick={() => setModal({ kind: "new", stage: "Lead" })}>
            <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New deal
          </button>
        </div>
      </div>
      <div className="header-bar">
        <div className="header-group">
          <label className="search-field">
            <Icon icon={Search02Icon} color="var(--crm-icon-muted)" />
            <input placeholder="Search deals" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search deals" />
          </label>
          <SortButton fields={SORT_FIELDS} sorts={sorts} onChange={setSorts} />
          <CascadeFilterButton fields={DEAL_FIELDS} rows={deals} filters={filters} onChange={setFilters} />
          {narrowed && (
            <span className="t-secondary t-caption">
              {visible.length} of {deals.length} deals
            </span>
          )}
        </div>
        <div className="segmented view-toggle" role="group" aria-label="View">
          <button aria-pressed={view === "board"} onClick={() => setView("board")}>
            <Icon icon={Layout3ColumnIcon} /> Board
          </button>
          <button aria-pressed={view === "list"} onClick={() => setView("list")}>
            <Icon icon={ListViewIcon} /> List
          </button>
        </div>
      </div>

      {view === "board" ? (
        <div className="board">
          {cols.map((stage, i) => {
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
                  <StageGlyph index={Math.min(i, stages.length - 1)} />
                  <span className="name">{stage}</span>
                  <span className="count-chip">{inStage.length}</span>
                  <span className="total">{shortMoney(total)}</span>
                  <button className="icon-btn icon-btn-sm" aria-label={`Add deal to ${stage}`} onClick={() => setModal({ kind: "new", stage })}>
                    <Icon icon={Add01Icon} color="var(--crm-icon-muted)" />
                  </button>
                  <StageMenu
                    stage={stage}
                    removable={!stages.includes(stage as Stage) && inStage.length === 0}
                    onAdd={() => setModal({ kind: "new", stage })}
                    onSort={() => setSorts([{ key: "value", dir: "desc" }])}
                    onRemove={() => setCols(cols.filter((c) => c !== stage))}
                  />
                </div>
                <div className="board-cards">
                  {inStage.map((d) => (
                    <DealCard
                      key={d.id}
                      deal={d}
                      stages={cols}
                      dragging={dragId === d.id}
                      onDragStart={() => setDragId(d.id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverStage(null);
                      }}
                      showSuggestion={suggestReady}
                      onAccept={() => d.suggestion && move(d.id, d.suggestion.to)}
                      onMove={(to) => move(d.id, to)}
                      onDelete={() => remove(d.id)}
                    />
                  ))}
                </div>
                <button className="add-slot" onClick={() => setModal({ kind: "new", stage })}>
                  <Icon icon={Add01Icon} color="var(--crm-icon-muted)" /> Add deal
                </button>
              </div>
            );
          })}
          {addingStage == null ? (
            <button className="add-stage" onClick={() => setAddingStage("")}>
              <Icon icon={Add01Icon} color="var(--crm-icon-muted)" />
              Add stage
            </button>
          ) : (
            <form
              className="add-stage form"
              onSubmit={(e) => {
                e.preventDefault();
                const n = addingStage.trim();
                if (n && !cols.includes(n)) setCols([...cols.slice(0, -1), n, cols[cols.length - 1]]);
                setAddingStage(null);
              }}
            >
              <input autoFocus className="input" placeholder="Stage name" value={addingStage} onChange={(e) => setAddingStage(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setAddingStage(null)} />
              <button className="btn btn-primary btn-sm" type="submit">
                Add
              </button>
            </form>
          )}
        </div>
      ) : (
        <DealsList deals={visible} />
      )}

      {modal?.kind === "new" && (
        <NewDealModal
          stage={modal.stage}
          stages={cols}
          onClose={() => setModal(null)}
          onCreate={(d) => {
            setDeals([...deals, d]);
            setModal(null);
            setToast({ message: `Added “${d.title}” to ${d.stage}`, undo: () => setDeals(deals) });
          }}
        />
      )}
      {modal?.kind === "import" && (
        <ImportDealsModal
          onClose={() => setModal(null)}
          onImport={(list) => {
            setDeals([...deals, ...list]);
            setModal(null);
            setToast({ message: `Imported ${list.length} deal${list.length === 1 ? "" : "s"}`, undo: () => setDeals(deals) });
          }}
        />
      )}

      {toast && <Toast message={toast.message} onUndo={toast.undo} onClose={closeToast} />}
    </>
  );
}

function MenuButton({ icon, label, children }: { icon: IconSvgElement | string; label: string; children: (close: () => void) => React.ReactNode }) {
  const pop = usePopover();
  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-secondary" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={icon} /> {label} <Icon icon={ArrowDown01Icon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 34, left: 0, width: 220 }}>
          {children(() => pop.setOpen(false))}
        </div>
      )}
    </div>
  );
}

function StageMenu({ stage, removable, onAdd, onSort, onRemove }: { stage: string; removable: boolean; onAdd: () => void; onSort: () => void; onRemove: () => void }) {
  const pop = usePopover();
  const run = (f: () => void) => () => (f(), pop.setOpen(false));
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className={`icon-btn icon-btn-sm ${pop.open ? "is-on" : ""}`} aria-label={`${stage} options`} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={MoreHorizontalIcon} color="var(--crm-icon-muted)" />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 26, right: 0, width: 200 }}>
          <button className="menu-item" role="menuitem" onClick={run(onAdd)}>
            <Icon icon={Add01Icon} /> Add deal
          </button>
          <button className="menu-item" role="menuitem" onClick={run(onSort)}>
            <Icon icon={Dollar01Icon} /> Sort by deal value
          </button>
          {removable && (
            <>
              <div className="menu-divider" />
              <button className="menu-item danger" role="menuitem" onClick={run(onRemove)}>
                <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Remove stage
              </button>
            </>
          )}
        </div>
      )}
    </span>
  );
}

function NewDealModal({ stage, stages: cols, onClose, onCreate }: { stage: string; stages: string[]; onClose: () => void; onCreate: (d: Deal) => void }) {
  const { accounts } = useAccounts();
  const [title, setTitle] = useState("");
  const [account, setAccount] = useState(accounts[0]?.name ?? "");
  const [value, setValue] = useState("");
  const [st, setSt] = useState(stage);
  const [priority, setPriority] = useState<Priority>("Medium");
  const [close, setClose] = useState("");
  const [owner, setOwner] = useState(currentUser);
  const create = () => {
    const dt = close ? new Date(close) : null;
    onCreate({
      id: `d${Date.now()}`,
      title: title.trim(),
      account,
      logo: "#5E6AD2",
      value: Number(value.replace(/[^0-9.]/g, "")) || 0,
      priority,
      close: dt ? `${MONTHS[dt.getMonth()]} ${dt.getDate()}` : "No date",
      next: "New deal",
      owner,
      days: 0,
      stage: st as Stage,
    });
  };
  return (
    <Modal
      title="New deal"
      onClose={onClose}
      width={480}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!title.trim()} onClick={create}>
            Create deal
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Deal name</span>
        <input autoFocus className="input" placeholder="e.g. Website refresh" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && title.trim() && create()} />
      </label>
      <div className="grid-2">
        <label className="field">
          <span className="label-sm">Account</span>
          <select className="select" value={account} onChange={(e) => setAccount(e.target.value)}>
            {accounts.map((a) => (
              <option key={a.id}>{a.name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label-sm">Deal value</span>
          <input className="input" inputMode="numeric" placeholder="$0" value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        <label className="field">
          <span className="label-sm">Stage</span>
          <select className="select" value={st} onChange={(e) => setSt(e.target.value)}>
            {cols.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label-sm">Priority</span>
          <select className="select" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            {(["High", "Medium", "Low"] as Priority[]).map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label-sm">Close date</span>
          <input className="input" type="date" value={close} onChange={(e) => setClose(e.target.value)} />
        </label>
        <label className="field">
          <span className="label-sm">Assigned to</span>
          <select className="select" value={owner} onChange={(e) => setOwner(e.target.value)}>
            {OWNERS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>
    </Modal>
  );
}

const DEAL_TEMPLATE = "Deal name,Account,Deal value,Stage,Priority,Close date,Assigned to\nWebsite refresh,Figma,25000,Lead,Medium,Jan 20,Joseph Ade\n";

function ImportDealsModal({ onClose, onImport }: { onClose: () => void; onImport: (d: Deal[]) => void }) {
  const [rows, setRows] = useState<Deal[] | null>(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const read = async (file: File) => {
    const grid = parseCsv(await file.text()).filter((r) => r.some((c) => c.trim()));
    const head = (grid[0] ?? []).map((h) => h.trim().toLowerCase());
    const col = (...names: string[]) => head.findIndex((h) => names.includes(h));
    const ti = col("deal name", "deal", "title", "name");
    if (ti < 0) return setError("We couldn’t find a “Deal name” column. Download the template to see the layout.");
    const at = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
    const [ai, vi, si, pi, ci, oi] = [col("account", "company"), col("deal value", "value", "amount"), col("stage"), col("priority"), col("close date", "close"), col("assigned to", "owner")];
    setError("");
    setRows(
      grid.slice(1).map((r, n) => ({
        id: `imp${Date.now()}${n}`,
        title: at(r, ti),
        account: at(r, ai) || "No account",
        logo: "#5E6AD2",
        value: Number(at(r, vi).replace(/[^0-9.]/g, "")) || 0,
        priority: (["High", "Medium", "Low"].includes(at(r, pi)) ? at(r, pi) : "Medium") as Priority,
        close: at(r, ci) || "No date",
        next: "Imported",
        owner: at(r, oi) || currentUser,
        days: 0,
        stage: (stages.includes(at(r, si) as Stage) ? at(r, si) : "Lead") as Stage,
      })),
    );
  };
  return (
    <Modal
      title="Import deals"
      sub="Upload a CSV. Columns are matched by name."
      onClose={onClose}
      width={520}
      footer={
        <>
          <button className="btn btn-secondary" onClick={() => download("deals-template.csv", DEAL_TEMPLATE)} style={{ marginRight: "auto" }}>
            Download template
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!rows?.length} onClick={() => rows && onImport(rows)}>
            {rows?.length ? `Import ${rows.length} deal${rows.length === 1 ? "" : "s"}` : "Import"}
          </button>
        </>
      }
    >
      <label
        className={`dropzone ${drag ? "drag" : ""}`}
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files[0];
          if (f) read(f);
        }}
      >
        <Icon icon={Download01Icon} size={18} />
        <span className="t-label">{rows ? `${rows.length} deals ready` : "Drop a CSV here, or click to choose"}</span>
        <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
      </label>
      {error && <div className="error-line">{error}</div>}
      {rows && rows.length > 0 && (
        <div className="review-list">
          {rows.slice(0, 6).map((d) => (
            <div key={d.id} className="review-line">
              <span className="t-label">{d.title}</span>
              <span className="t-secondary">
                {d.account} · {fullMoney(d.value)} · {d.stage}
              </span>
            </div>
          ))}
          {rows.length > 6 && <div className="t-secondary">and {rows.length - 6} more</div>}
        </div>
      )}
    </Modal>
  );
}

function DealCard({
  deal: d,
  dragging,
  onDragStart,
  onDragEnd,
  showSuggestion,
  onAccept,
  stages: cols,
  onMove,
  onDelete,
}: {
  deal: Deal;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  showSuggestion: boolean;
  onAccept: () => void;
  stages: string[];
  onMove: (to: string) => void;
  onDelete: () => void;
}) {
  const pop = usePopover();
  const acc = accountIdFor(d.account);
  const suggest = showSuggestion && d.suggestion;
  // At-risk deals sit inside a rose frame with a "This deal is at risk" strip
  // on top (C03); the frame is then what gets dragged.
  const drag = {
    draggable: true,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.effectAllowed = "move";
      onDragStart();
    },
    onDragEnd,
  };
  const card = (
    <article
      className={`deal-card ${suggest ? "suggested" : ""} ${dragging && !d.atRisk ? "dragging" : ""}`}
      {...(d.atRisk ? {} : drag)}
      aria-label={`${d.title}, ${d.account}, ${fullMoney(d.value)}`}
    >
      <div className="title">
        <span className="truncate" style={{ flex: 1 }}>
          {d.title}
        </span>
        <span className="pop-anchor" {...pop.anchor}>
          <button className={`icon-btn icon-btn-xs ${pop.open ? "is-on" : ""}`} aria-label={`More for ${d.title}`} onClick={() => pop.setOpen(!pop.open)}>
            <Icon icon={MoreHorizontalIcon} color="var(--crm-icon-muted)" />
          </button>
          {pop.open && (
            <div className="menu" role="menu" style={{ top: 22, right: 0, width: 200 }}>
              {acc && (
                <Link className="menu-item" role="menuitem" href={`/accounts/${acc}`}>
                  <Icon icon={Building03Icon} /> Open {d.account}
                </Link>
              )}
              <div className="menu-label">Move to</div>
              {cols
                .filter((c) => c !== d.stage)
                .map((c) => (
                  <button key={c} className="menu-item" role="menuitem" onClick={() => (onMove(c), pop.setOpen(false))}>
                    {c}
                  </button>
                ))}
              <div className="menu-divider" />
              <button className="menu-item danger" role="menuitem" onClick={() => (onDelete(), pop.setOpen(false))}>
                <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete deal
              </button>
            </div>
          )}
        </span>
      </div>
      <div className="deal-props">
        <div className="deal-prop">
          <span className="k"><Icon icon={Building03Icon} size={12} color="var(--crm-icon-muted)" /> Account</span>
          <span className="v account"><CompanyLogo name={d.account} colour={d.logo} /> {d.account}</span>
        </div>
        <div className="deal-prop">
          <span className="k"><Icon icon={DollarCircleIcon} size={12} color="var(--crm-icon-muted)" /> Deal value</span>
          <Tag hue="green">{fullMoney(d.value)}</Tag>
        </div>
        <div className="deal-prop">
          <span className="k"><Icon icon={Flag02Icon} size={12} color="var(--crm-icon-muted)" /> Priority</span>
          <Tag hue={priorityHue[d.priority]}>{d.priority}</Tag>
        </div>
        <div className="deal-prop">
          <span className="k"><Icon icon={Calendar03Icon} size={12} color="var(--crm-icon-muted)" /> Close date</span>
          <span className="v date-chip">{d.close}</span>
        </div>
      </div>
      <div className={`next-step ${d.atRisk ? "risk" : ""}`}>
        <Icon icon={SparklesIcon} size={12} color={d.atRisk ? "var(--crm-tag-rose-fg)" : "var(--crm-icon-muted)"} />
        <span className="truncate">{d.next}</span>
      </div>
      {suggest && d.suggestion && (
        <div className="suggest-box">
          <p>
            <HermesLogo size={14} />
            <span>
              {d.suggestion.why} Move to {d.suggestion.to}?
            </span>
          </p>
          <button className="btn btn-primary" onClick={onAccept}>
            Move to {d.suggestion.to}
          </button>
        </div>
      )}
      <div className="deal-owner">
        <Avatar name={d.owner} />
        {d.owner}
        {d.days > 0 && (
          <span className={`days ${d.atRisk ? "risk" : ""}`}>
            <Icon icon={Clock01Icon} size={12} color={d.atRisk ? "var(--crm-text-danger)" : "var(--crm-icon-muted)"} />
            {d.days}d
          </span>
        )}
      </div>
    </article>
  );
  if (!d.atRisk) return card;
  return (
    <div className={`deal-risk ${dragging ? "dragging" : ""}`} {...drag}>
      <div className="deal-risk-head">
        <Icon icon={Alert02Icon} color="var(--crm-text-danger)" />
        <span className="truncate">This deal is at risk</span>
      </div>
      {card}
    </div>
  );
}

/**
 * Stage icons, drawn from the Figma exports (C03 stage headers): eight dots
 * for Lead, a grey ring with a dark wedge filling 1/4, 1/2 and 3/4 (the last
 * in blue for Negotiation), and checkmark-circle-02 for Won. Colours come
 * from theme tokens so the icons follow dark mode.
 */
function StageGlyph({ index }: { index: number }) {
  const ring = "var(--crm-icon-muted)";
  const fill = "var(--crm-icon-default)";
  if (index === stages.length - 1) return <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" />;
  if (index === 0)
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <circle cx="7" cy="7" r="5.1" fill="none" stroke={ring} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="0 4.005" />
      </svg>
    );
  const wedge = [
    "M7 3.5A3.5 3.5 0 0 1 10.5 7H7Z",
    "M7 3.5A3.5 3.5 0 0 1 7 10.5V3.5Z",
    "M7 3.5A3.5 3.5 0 1 1 3.5 7H7Z",
  ][Math.min(index, 3) - 1];
  const blue = index === 3;
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
      <circle cx="7" cy="7" r="5.25" fill="none" stroke={blue ? "var(--crm-tag-blue-fg)" : ring} strokeWidth="1.5" />
      <path d={wedge} fill={blue ? "var(--crm-tag-blue-fg)" : fill} />
    </svg>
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
