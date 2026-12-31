"use client";

/*
 * Accounts (Figma screens 01-21): saved views, column settings, sort,
 * filters, import, new account, row menu, multi-select, the account side
 * panel, delete confirmation, empty states and Ask Hermes.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowDown03Icon,
  ArrowExpand01Icon,
  Calendar03Icon,
  Cancel01Icon,
  ChartIncreaseIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Database01Icon,
  Delete02Icon,
  DollarCircleIcon,
  Download01Icon,
  DragDropVerticalIcon,
  Globe02Icon,
  LeftToRightListBulletIcon,
  Link01Icon,
  Menu06Icon,
  MoreHorizontalIcon,
  Note01Icon,
  Search01Icon,
  Settings01Icon,
  Tag01Icon,
  Tick02Icon,
  UserGroupIcon,
  UserIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { AskHermesButton, Breadcrumb, CompanyLogo, EmptyState, HermesLogo, Icon, PersonPill, Tag } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { usePopover, Modal } from "@/components/Overlay";
import { applyFilters, applySorts, FilterButton, FilterChips, SortButton, type Field, type Filter, type Sort } from "@/components/TableControls";
import { categories, categoryHue, currentUser, headcountMin, money, moneyTotal, type Account } from "@/lib/data/accounts";
import { useAccounts } from "@/lib/store/accounts";
import { AccountPanel } from "./AccountPanel";
import { AskHermesPanel } from "./AskHermesPanel";
import { DeleteModal, download, ImportModal, MergeModal, NewAccountModal } from "./AccountModals";
import { OWNERS } from "./AccountParts";

/* ---------------- Fields for sort and filter ---------------- */
const FIELDS: Field<Account>[] = [
  { key: "name", label: "Account", icon: Database01Icon, type: "text", get: (a) => a.name },
  { key: "category", label: "Category", icon: Tag01Icon, type: "enum", get: (a) => a.category, options: categories },
  { key: "status", label: "Status", icon: CheckmarkCircle02Icon, type: "enum", get: (a) => a.status },
  { key: "owner", label: "Owner", icon: UserIcon, type: "enum", get: (a) => a.owner, options: OWNERS },
  { key: "headcount", label: "Headcount", icon: UserGroupIcon, type: "number", get: (a) => a.headcount, num: (a) => headcountMin(a.headcount) },
  { key: "revenue", label: "Annual revenue", icon: DollarCircleIcon, type: "number", get: (a) => a.revenue },
  { key: "funding", label: "Last funding", icon: ChartIncreaseIcon, type: "number", get: (a) => a.funding },
  { key: "domain", label: "Domain", icon: Globe02Icon, type: "text", get: (a) => a.domain },
  { key: "lastActivity", label: "Last activity", icon: Clock01Icon, type: "number", get: (a) => a.lastTouchDays },
  { key: "created", label: "Created", icon: Calendar03Icon, type: "text", get: (a) => a.created },
];
// The filter menu lists these (Figma 11); "Account" itself is a sort key only.
const FILTER_FIELDS = FIELDS.filter((f) => f.key !== "name");
const SORT_FIELDS = FIELDS.filter((f) => ["name", "category", "headcount", "revenue", "funding", "lastActivity", "owner"].includes(f.key));

/* ---------------- Columns ---------------- */
type Col = { key: string; label: string; width: number; num?: boolean; hermes?: boolean; cell: (a: Account, extra: Record<string, string>) => React.ReactNode };

function icpScore(a: Account) {
  // Hermes column: a stable 1-100 score from size, funding and fit.
  const s = (headcountMin(a.headcount) > 1000 ? 30 : 15) + (a.status === "Active client" ? 30 : 15) + (a.funding > 1e9 ? 25 : 10) + (a.name.length % 15);
  return Math.min(99, s);
}

const BASE_COLS: Col[] = [
  { key: "category", label: "Category", width: 180, cell: (a) => <Tag hue={categoryHue[a.category] ?? "grey"}>{a.category}</Tag> },
  { key: "description", label: "Description", width: 250, cell: (a) => <span className="truncate block">{a.description}</span> },
  {
    key: "domain",
    label: "Domain",
    width: 150,
    cell: (a) => (
      <a className="link" href={`https://${a.domain}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
        {a.domain}
      </a>
    ),
  },
  { key: "headcount", label: "Headcount", width: 120, cell: (a) => a.headcount },
  { key: "revenue", label: "Annual Revenue", width: 130, num: true, cell: (a) => money(a.revenue) },
  {
    key: "funding",
    label: "Last Funding / Year",
    width: 160,
    num: true,
    cell: (a) => (
      <span className="cell-money">
        <Tag hue="green">{money(a.funding)}</Tag>
        {a.fundingYear}
      </span>
    ),
  },
  { key: "contact", label: "Primary Contact", width: 200, cell: (a) => <PersonPill name={a.contact} /> },
  {
    key: "icp",
    label: "ICP fit score",
    width: 130,
    num: true,
    hermes: true,
    cell: (a) => {
      const s = icpScore(a);
      return <Tag hue={s >= 70 ? "green" : s >= 50 ? "amber" : "rose"}>{s}</Tag>;
    },
  },
  { key: "lastActivity", label: "Last activity", width: 200, cell: (a) => <span className="truncate block">{a.lastTouch}</span> },
  { key: "retainer", label: "Retainer value", width: 140, num: true, cell: (a) => (a.retainer ? `${money(a.retainer)} / mo` : "—") },
];
const SHOWN_DEFAULT = ["category", "description", "domain", "headcount", "revenue", "funding", "contact"];

/* ---------------- Views ---------------- */
type View = { id: string; name: string; icon: IconSvgElement | string; /* "hermes" draws the Hermes mark */ test?: (a: Account) => boolean; filters?: Filter[]; sorts?: Sort[]; ids?: string[]; custom?: boolean };
const BUILT_IN: View[] = [
  { id: "all", name: "All Accounts", icon: "accounts" },
  { id: "mine", name: "My accounts", icon: UserIcon, test: (a) => a.owner === currentUser },
  { id: "active", name: "Active clients", icon: CheckmarkCircle02Icon, test: (a) => a.status === "Active client" },
  { id: "prospects", name: "Prospects", icon: ViewIcon, test: (a) => a.status === "Prospect" },
  { id: "churn", name: "Churn risk", icon: "hermes", test: (a) => !!a.churnRisk },
];

function toCsv(list: Account[]) {
  const head = ["Account", "Category", "Description", "Domain", "Headcount", "Annual revenue", "Last funding", "Funding year", "Primary contact", "Owner", "Status"];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  return [head, ...list.map((a) => [a.name, a.category, a.description, a.domain, a.headcount, a.revenue, a.funding, a.fundingYear, a.contact, a.owner, a.status])]
    .map((r) => r.map(esc).join(","))
    .join("\n");
}

export function AccountsView({ initialOpen, initialNew, initialIds }: { initialOpen?: string; initialNew?: boolean; initialIds?: string[] } = {}) {
  const router = useRouter();
  const store = useAccounts();
  const { accounts } = store;

  const [views, setViews] = useState<View[]>(BUILT_IN);
  const [viewId, setViewId] = useState("all");
  const view = views.find((v) => v.id === viewId) ?? views[0];
  const [filters, setFilters] = useState<Filter[]>([]);
  const [sorts, setSorts] = useState<Sort[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [hermesIds, setHermesIds] = useState<string[] | null>(initialIds ?? null);
  const [shown, setShown] = useState<string[]>(SHOWN_DEFAULT);
  const [customCols, setCustomCols] = useState<{ key: string; label: string }[]>([]);
  const [extra, setExtra] = useState<Record<string, Record<string, string>>>({});

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(initialOpen ?? null);
  const [hermes, setHermes] = useState<{ focus?: Account } | null>(null);
  const [modal, setModal] = useState<
    | { kind: "new" }
    | { kind: "import" }
    | { kind: "delete"; list: Account[] }
    | { kind: "merge"; a: Account }
    | { kind: "views" }
    | null
  >(initialNew ? { kind: "new" } : null);
  const [toast, setToast] = useState<{ msg: string; action?: { label: string; run: () => void } } | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const say = useCallback((msg: string, action?: { label: string; run: () => void }) => setToast({ msg, action }), []);

  const filterPop = usePopover();

  const cols: Col[] = useMemo(() => {
    const custom: Col[] = customCols.map((c) => ({ key: c.key, label: c.label, width: 160, cell: (a, x) => x[c.key] ?? "" }));
    const all = [...BASE_COLS, ...custom];
    return shown.map((k) => all.find((c) => c.key === k)!).filter(Boolean);
  }, [shown, customCols]);

  const rows = useMemo(() => {
    let list = accounts;
    if (view.test) list = list.filter(view.test);
    if (view.ids) list = list.filter((a) => view.ids!.includes(a.id));
    if (hermesIds) list = list.filter((a) => hermesIds.includes(a.id));
    list = applyFilters(list, FILTER_FIELDS, filters);
    return applySorts(list, SORT_FIELDS, sorts);
  }, [accounts, view, hermesIds, filters, sorts]);

  const open = openId ? rows.find((a) => a.id === openId) ?? accounts.find((a) => a.id === openId) : undefined;
  const openIndex = open ? rows.findIndex((a) => a.id === open.id) : -1;

  // Space opens the preview of the row under the pointer (Figma 02: "Open preview  Space").
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === " " && hoverId) {
        e.preventDefault();
        setOpenId(hoverId);
      }
      if (openId && (e.key === "ArrowDown" || e.key === "ArrowUp") && !t.closest(".menu, .popover")) {
        e.preventDefault();
        const i = rows.findIndex((a) => a.id === openId) + (e.key === "ArrowDown" ? 1 : -1);
        if (rows[i]) setOpenId(rows[i].id);
      }
      if (e.key === "Escape" && openId && !document.querySelector(".modal, .menu, .popover")) setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hoverId, openId, rows]);

  const pickView = (id: string) => {
    const v = views.find((x) => x.id === id)!;
    setViewId(id);
    setFilters(v.filters ?? []);
    setSorts(v.sorts ?? []);
    setHermesIds(null);
    setSelected(new Set());
  };

  const saveView = (name: string) => {
    const id = `v-${Date.now().toString(36)}`;
    setViews((l) => [...l, { id, name, icon: LeftToRightListBulletIcon, custom: true, test: view.test, ids: hermesIds ?? view.ids, filters, sorts }]);
    setViewId(id);
    setHermesIds(null);
    say(`Saved “${name}” to your views`);
  };

  const removeAccounts = (list: Account[], verb: "deleted" | "archived") => {
    const gone = store.remove(list.map((a) => a.id));
    setSelected(new Set());
    if (openId && list.some((a) => a.id === openId)) setOpenId(null);
    say(list.length === 1 ? `${list[0].name} ${verb}` : `${list.length} accounts ${verb}`, { label: "Undo", run: () => store.restore(gone) });
  };

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allSelected = rows.length > 0 && rows.every((a) => selected.has(a.id));
  const selectedList = rows.filter((a) => selected.has(a.id));
  const filtered = filters.length > 0 || !!hermesIds;
  const total = view.test || view.ids ? accounts.filter((a) => (!view.test || view.test(a)) && (!view.ids || view.ids.includes(a.id))).length : accounts.length;

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      say(msg);
    } catch {
      say(text);
    }
  };

  return (
    <div className="split">
      <div className="split-main">
        <div className="header-bar">
          <Breadcrumb current="Accounts" />
          {!hermes && !open && <AskHermesButton onClick={() => setHermes({})} />}
        </div>

        <div className="header-bar">
          <div className="header-group">
            <ViewsMenu
              views={views}
              current={view}
              counts={Object.fromEntries(views.map((v) => [v.id, accounts.filter((a) => (!v.test || v.test(a)) && (!v.ids || v.ids.includes(a.id))).length]))}
              onPick={pickView}
              onSave={saveView}
              onManage={() => setModal({ kind: "views" })}
            />
            <ColumnSettings
              cols={[...BASE_COLS, ...customCols.map((c) => ({ ...c, width: 160, cell: () => null }))]}
              shown={shown}
              setShown={setShown}
              onNewProperty={(label) => {
                const key = `c-${Date.now().toString(36)}`;
                setCustomCols((l) => [...l, { key, label }]);
                setShown((s) => [...s, key]);
                say(`Added the “${label}” column. Click a cell to fill it in.`);
              }}
            />
          </div>
          <div className="header-group tight">
            <button className="btn btn-secondary" onClick={() => setModal({ kind: "import" })}>
              <Icon icon={ArrowDown03Icon} /> Import
            </button>
            <button className="btn btn-primary" onClick={() => setModal({ kind: "new" })}>
              <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New Account
            </button>
          </div>
        </div>

        <div className="header-bar filters-bar">
          <div className="header-group wrap">
            <SortButton fields={SORT_FIELDS} sorts={sorts} onChange={setSorts} />
            <FilterButton fields={FILTER_FIELDS} rows={accounts} filters={filters} onChange={setFilters} onEdit={setEditing} noun="accounts" pop={filterPop} />
            {hermesIds && (
              <div className="filter-chip">
                <span className="seg">
                  <HermesLogo size={14} /> Hermes
                </span>
                <span className="seg val">{hermesIds.length} accounts</span>
                <button className="seg x" aria-label="Remove Hermes filter" onClick={() => setHermesIds(null)}>
                  <Icon icon={Cancel01Icon} size={12} />
                </button>
              </div>
            )}
            <FilterChips
              fields={FILTER_FIELDS}
              rows={accounts}
              filters={filters}
              onChange={setFilters}
              editing={editing}
              setEditing={setEditing}
              onAdd={() => filterPop.setOpen(true)}
            />
          </div>
          {filtered && (
            <div className="header-group tight">
              <button
                className="btn btn-subtle"
                onClick={() => {
                  setFilters([]);
                  setHermesIds(null);
                }}
              >
                Clear
              </button>
              <SaveViewButton onSave={saveView} />
            </div>
          )}
        </div>

        {accounts.length === 0 ? (
          <EmptyState
            illustration="accounts"
            title="No accounts yet"
            description="Add the companies you work with, or let Hermes find them in your inbox."
            actions={
              <>
                <button className="btn btn-secondary" onClick={() => setModal({ kind: "import" })}>
                  <Icon icon={ArrowDown03Icon} /> Import
                </button>
                <button className="btn btn-primary" onClick={() => setModal({ kind: "new" })}>
                  <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New Account
                </button>
              </>
            }
          />
        ) : (
          <div className={`table-wrap ${selected.size ? "table-selecting" : ""}`}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 180, minWidth: 180 }}>
                    <div className="cell-account">
                      {/* Figma's header has no checkbox at rest; select-all appears once rows are selected (03 bulk). */}
                      {selected.size > 0 && (
                        <input
                          type="checkbox"
                          className="checkbox"
                          aria-label="Select all accounts"
                          checked={allSelected}
                          onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map((a) => a.id)))}
                        />
                      )}
                      <span style={{ flex: 1 }}>Account</span>
                      <AddColumnButton
                        hidden={BASE_COLS.filter((c) => !shown.includes(c.key))}
                        onAdd={(k) => setShown((s) => [...s, k])}
                      />
                    </div>
                  </th>
                  {cols.map((c) => (
                    <th key={c.key} className={c.num ? "num" : undefined} style={{ width: c.width, minWidth: c.width }}>
                      {c.hermes ? (
                        <span className="th-hermes">
                          <HermesLogo size={12} /> {c.label}
                        </span>
                      ) : (
                        c.label
                      )}
                    </th>
                  ))}
                  <th className="filler" aria-hidden />
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr
                    key={a.id}
                    className={[selected.has(a.id) && "selected", openId === a.id && "open"].filter(Boolean).join(" ") || undefined}
                    onMouseEnter={() => setHoverId(a.id)}
                    onMouseLeave={() => setHoverId((h) => (h === a.id ? null : h))}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest("input, button, a, .menu, [data-no-open]")) return;
                      setHermes(null);
                      setOpenId(a.id);
                    }}
                  >
                    <td style={{ overflow: "visible" }}>
                      <div className="cell-account">
                        <input type="checkbox" className="checkbox row-check" aria-label={`Select ${a.name}`} checked={selected.has(a.id)} onChange={() => toggle(a.id)} />
                        <span className="name">
                          <CompanyLogo name={a.name} src={a.logo} colour={a.tile} />
                          <span className="truncate">{a.name}</span>
                        </span>
                        <RowMenu
                          a={a}
                          views={views.filter((v) => v.custom)}
                          onOpen={() => (setHermes(null), setOpenId(a.id))}
                          onFull={() => router.push(`/accounts/${a.id}`)}
                          onAsk={() => (setOpenId(null), setHermes({ focus: a }))}
                          onOwner={(o) => {
                            store.update(a.id, { owner: o });
                            say(`${a.name} is now owned by ${o}`);
                          }}
                          onAddToView={(vid) => {
                            if (vid === "new") {
                              const id = `v-${Date.now().toString(36)}`;
                              setViews((l) => [...l, { id, name: "Pinned", icon: LeftToRightListBulletIcon, custom: true, ids: [a.id] }]);
                              say(`Added ${a.name} to a new view, “Pinned”`);
                            } else {
                              setViews((l) => l.map((v) => (v.id === vid ? { ...v, ids: [...new Set([...(v.ids ?? accounts.map((x) => x.id)), a.id])] } : v)));
                              say(`Added ${a.name} to ${views.find((v) => v.id === vid)?.name}`);
                            }
                          }}
                          onCopy={() => copy(`${window.location.origin}/accounts/${a.id}`, "Link copied")}
                          onDelete={() => setModal({ kind: "delete", list: [a] })}
                        />
                      </div>
                    </td>
                    {cols.map((c) => (
                      <td key={c.key} className={c.num ? "num" : undefined} style={{ maxWidth: c.width }}>
                        {customCols.some((x) => x.key === c.key) ? (
                          <input
                            data-no-open
                            className="cell-input"
                            aria-label={`${c.label} for ${a.name}`}
                            value={extra[a.id]?.[c.key] ?? ""}
                            placeholder="Empty"
                            onChange={(e) => setExtra((x) => ({ ...x, [a.id]: { ...x[a.id], [c.key]: e.target.value } }))}
                          />
                        ) : (
                          c.cell(a, extra[a.id] ?? {})
                        )}
                      </td>
                    ))}
                    <td className="filler" aria-hidden />
                  </tr>
                ))}
                <tr className="spacer-row" aria-hidden>
                  {Array.from({ length: cols.length + 2 }, (_, i) => (
                    <td key={i} />
                  ))}
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td className="num">{filtered || view.id !== "all" ? `${rows.length} of ${total} Accounts` : `${rows.length} Accounts`}</td>
                  {cols.map((c) => (
                    <td key={c.key} className="num">
                      {c.key === "revenue" ? moneyTotal(rows.reduce((n, a) => n + a.revenue, 0)) : c.key === "funding" ? moneyTotal(rows.reduce((n, a) => n + a.funding, 0)) : ""}
                    </td>
                  ))}
                  <td className="filler" />
                </tr>
              </tfoot>
            </table>

            {rows.length === 0 && (
              <div className="no-results">
                <span className="no-results-icon">
                  <Icon icon={Search01Icon} size={18} />
                </span>
                <h3>No accounts match these filters</h3>
                <p className="t-secondary">
                  {filters[0]?.values?.length
                    ? `Nothing in ${view.name === "All Accounts" ? "Accounts" : view.name} has the ${FILTER_FIELDS.find((f) => f.key === filters[0].key)?.label.toLowerCase()} ${filters[0].values.join(" or ")}. Try removing a filter.`
                    : "Try removing a filter."}
                </p>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setFilters([]);
                    setHermesIds(null);
                    if (view.id !== "all") pickView("all");
                  }}
                >
                  Clear filters
                </button>
                <div className="hermes-note slim">
                  <HermesLogo size={16} /> Hermes can look for matching companies in your inbox.
                  <button className="link-btn" onClick={() => setModal({ kind: "import" })}>
                    Search inbox
                  </button>
                </div>
              </div>
            )}

            {selected.size > 0 && (
              <div className="bulk-bar dark" role="toolbar" aria-label="Bulk actions">
                <span className="count">{selected.size} selected</span>
                <button className="bulk-btn" onClick={() => setHermes({})}>
                  <HermesLogo size={14} /> Ask Hermes
                </button>
                <BulkOwner
                  onPick={(o) => {
                    selectedList.forEach((a) => store.update(a.id, { owner: o }));
                    say(`${selectedList.length} accounts now owned by ${o}`);
                  }}
                />
                <button
                  className="bulk-btn"
                  onClick={() => {
                    const id = `v-${Date.now().toString(36)}`;
                    setViews((l) => [...l, { id, name: `Selection of ${selectedList.length}`, icon: LeftToRightListBulletIcon, custom: true, ids: selectedList.map((a) => a.id) }]);
                    say(`Saved the ${selectedList.length} accounts as a view`);
                  }}
                >
                  <Icon icon={Database01Icon} color="currentColor" /> Add to view
                </button>
                <button
                  className="bulk-btn"
                  onClick={() => {
                    download("accounts.csv", toCsv(selectedList));
                    say(`Exported ${selectedList.length} accounts to accounts.csv`);
                  }}
                >
                  <Icon icon={Download01Icon} color="currentColor" /> Export
                </button>
                <button className="bulk-btn" onClick={() => setModal({ kind: "delete", list: selectedList })}>
                  <Icon icon={Delete02Icon} color="currentColor" /> Delete
                </button>
                <button className="bulk-btn icon" aria-label="Clear selection" onClick={() => setSelected(new Set())}>
                  <Icon icon={Cancel01Icon} color="currentColor" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {open && !hermes && (
        <AccountPanel
          key={open.id}
          a={open}
          index={openIndex}
          total={rows.length}
          onClose={() => setOpenId(null)}
          onStep={(d) => rows[openIndex + d] && setOpenId(rows[openIndex + d].id)}
          onAskHermes={(a) => setHermes({ focus: a })}
          onDelete={(a) => setModal({ kind: "delete", list: [a] })}
          onArchive={(a) => removeAccounts([a], "archived")}
          onMerge={(a) => setModal({ kind: "merge", a })}
          onToast={(m) => say(m)}
        />
      )}
      {hermes && (
        <AskHermesPanel
          key={hermes.focus?.id ?? "all"}
          accounts={rows}
          focus={hermes.focus}
          scope={hermes.focus ? hermes.focus.name : `${view.name} · ${rows.length}`}
          onClose={() => setHermes(null)}
          onShowInTable={(ids) => {
            setHermesIds(ids);
            setFilters([]);
          }}
          onToast={(m) => say(m)}
        />
      )}

      {modal?.kind === "new" && (
        <NewAccountModal
          onClose={() => setModal(null)}
          onCreate={(a) => {
            store.add(a);
            setModal(null);
            say(`${a.name} added to Accounts`, { label: "Open", run: () => setOpenId(a.id) });
          }}
        />
      )}
      {modal?.kind === "import" && (
        <ImportModal
          existing={accounts}
          onClose={() => setModal(null)}
          onConnect={(t) => router.push(`/settings/connections?connect=${encodeURIComponent(t)}`)}
          onImport={(list, merged) => {
            store.addMany(list);
            setModal(null);
            say(`Imported ${list.length} account${list.length === 1 ? "" : "s"}${merged ? `, skipped ${merged} you already had` : ""}`, {
              label: "Undo",
              run: () => store.remove(list.map((a) => a.id)),
            });
          }}
        />
      )}
      {modal?.kind === "delete" && (
        <DeleteModal
          list={modal.list}
          onClose={() => setModal(null)}
          onConfirm={() => {
            removeAccounts(modal.list, "deleted");
            setModal(null);
          }}
        />
      )}
      {modal?.kind === "merge" && (
        <MergeModal
          a={modal.a}
          others={accounts.filter((x) => x.id !== modal.a.id)}
          onClose={() => setModal(null)}
          onMerge={(into) => {
            const gone = store.remove([modal.a.id]);
            setModal(null);
            setOpenId(into.id);
            say(`Merged ${modal.a.name} into ${into.name}`, { label: "Undo", run: () => store.restore(gone) });
          }}
        />
      )}
      {modal?.kind === "views" && (
        <Modal title="Manage views" sub="Built-in views can’t be removed. Your own views can." onClose={() => setModal(null)} width={440}>
          <div className="manage-views">
            {views.map((v) => (
              <div key={v.id} className="manage-line">
                {v.icon === "hermes" ? <HermesLogo size={14} /> : <Icon icon={v.icon} />}
                <span style={{ flex: 1 }}>{v.name}</span>
                {v.custom ? (
                  <button
                    className="icon-btn"
                    aria-label={`Delete view ${v.name}`}
                    onClick={() => {
                      setViews((l) => l.filter((x) => x.id !== v.id));
                      if (viewId === v.id) pickView("all");
                    }}
                  >
                    <Icon icon={Delete02Icon} />
                  </button>
                ) : (
                  <span className="t-secondary" style={{ fontSize: 12 }}>
                    Built in
                  </span>
                )}
              </div>
            ))}
          </div>
        </Modal>
      )}

      {toast && (
        <Toast
          message={toast.msg}
          onClose={closeToast}
          action={toast.action}
          icon={<Icon icon={CheckmarkCircle02Icon} color="var(--crm-icon-on-inverse)" />}
        />
      )}
    </div>
  );
}

/* ---------------- Header pieces ---------------- */

function ViewsMenu({
  views,
  current,
  counts,
  onPick,
  onSave,
  onManage,
}: {
  views: View[];
  current: View;
  counts: Record<string, number>;
  onPick: (id: string) => void;
  onSave: (name: string) => void;
  onManage: () => void;
}) {
  const pop = usePopover();
  const [naming, setNaming] = useState<string | null>(null);
  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-secondary" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        {current.icon === "hermes" ? <HermesLogo size={14} /> : <Icon icon={current.icon} />} {current.name} <Icon icon={ArrowDown01Icon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 34, left: 0, width: 190 }}>
          <div className="menu-label">Views</div>
          {views.map((v) => (
            <button
              key={v.id}
              className="menu-item"
              role="menuitemradio"
              aria-checked={v.id === current.id}
              data-active={v.id === current.id}
              onClick={() => {
                onPick(v.id);
                pop.setOpen(false);
              }}
            >
              {v.icon === "hermes" ? <HermesLogo size={14} /> : <Icon icon={v.icon} />}
              <span style={{ flex: 1 }}>{v.name}</span>
              <span className="t-secondary">{counts[v.id]}</span>
              {v.id === current.id && <Icon icon={Tick02Icon} />}
            </button>
          ))}
          <div className="menu-divider" />
          {naming == null ? (
            <button className="menu-item" role="menuitem" onClick={() => setNaming("")}>
              <Icon icon={Add01Icon} /> Save current view as…
            </button>
          ) : (
            <form
              className="menu-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (naming.trim()) {
                  onSave(naming.trim());
                  setNaming(null);
                  pop.setOpen(false);
                }
              }}
            >
              <input autoFocus className="input" placeholder="View name" value={naming} onChange={(e) => setNaming(e.target.value)} />
            </form>
          )}
          <button
            className="menu-item"
            role="menuitem"
            onClick={() => {
              onManage();
              pop.setOpen(false);
            }}
          >
            <Icon icon={Settings01Icon} /> Manage views
          </button>
        </div>
      )}
    </div>
  );
}

function SaveViewButton({ onSave }: { onSave: (name: string) => void }) {
  const pop = usePopover();
  const [name, setName] = useState("");
  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-secondary" onClick={() => pop.setOpen(!pop.open)}>
        Save as view
      </button>
      {pop.open && (
        <form
          className="popover"
          style={{ right: 0, top: 34, width: 240 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onSave(name.trim());
            setName("");
            pop.setOpen(false);
          }}
        >
          <div className="menu-label">Name this view</div>
          <input autoFocus className="input" placeholder="e.g. Big design tools" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn btn-primary" type="submit" disabled={!name.trim()} style={{ marginTop: 8, width: "100%" }}>
            Save view
          </button>
        </form>
      )}
    </div>
  );
}

function ColumnSettings({
  cols,
  shown,
  setShown,
  onNewProperty,
}: {
  cols: Col[];
  shown: string[];
  setShown: (f: (s: string[]) => string[]) => void;
  onNewProperty: (label: string) => void;
}) {
  const pop = usePopover();
  const [q, setQ] = useState("");
  const [drag, setDrag] = useState<string | null>(null);
  const [naming, setNaming] = useState<string | null>(null);
  const match = (c: Col) => c.label.toLowerCase().includes(q.toLowerCase());
  const shownCols = shown.map((k) => cols.find((c) => c.key === k)!).filter(Boolean);
  const hidden = cols.filter((c) => !shown.includes(c.key));
  const flip = (k: string) => setShown((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));

  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-secondary" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={Menu06Icon} /> Column settings <Icon icon={ArrowDown01Icon} />
      </button>
      {pop.open && (
        <div className="popover columns-pop" role="dialog" aria-label="Column settings">
          <div className="pop-search">
            <Icon icon={Search01Icon} color="var(--crm-icon-muted)" />
            <input autoFocus placeholder="Search columns" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="menu-label">Shown</div>
          <label className="menu-item static">
            <input type="checkbox" className="checkbox" checked disabled />
            <span style={{ flex: 1 }}>Account</span>
            <span className="t-secondary">Pinned</span>
          </label>
          {shownCols.filter(match).map((c) => (
            <div
              key={c.key}
              className={`menu-item col-line ${drag === c.key ? "dragging" : ""}`}
              draggable
              onDragStart={() => setDrag(c.key)}
              onDragEnd={() => setDrag(null)}
              onDragOver={(e) => {
                e.preventDefault();
                if (!drag || drag === c.key) return;
                setShown((s) => {
                  const n = s.filter((x) => x !== drag);
                  n.splice(n.indexOf(c.key), 0, drag);
                  return n;
                });
              }}
            >
              <input type="checkbox" className="checkbox" aria-label={`Show ${c.label}`} checked onChange={() => flip(c.key)} />
              <span style={{ flex: 1 }}>{c.label}</span>
              <span className="drag-handle" title="Drag to reorder">
                <Icon icon={DragDropVerticalIcon} color="var(--crm-icon-muted)" />
              </span>
            </div>
          ))}
          {hidden.filter(match).length > 0 && (
            <>
              <div className="menu-divider" />
              <div className="menu-label">Hidden</div>
              {hidden.filter(match).map((c) => (
                <label key={c.key} className="menu-item">
                  <input type="checkbox" className="checkbox" aria-label={`Show ${c.label}`} checked={false} onChange={() => flip(c.key)} />
                  <span style={{ flex: 1 }}>{c.label}</span>
                  {c.hermes && <span className="t-secondary">Hermes</span>}
                </label>
              ))}
            </>
          )}
          <div className="menu-divider" />
          <button className="menu-item" onClick={() => setShown((s) => (s.includes("icp") ? s : [...s, "icp"]))}>
            <HermesLogo size={14} /> Add a Hermes column
          </button>
          {naming == null ? (
            <button className="menu-item" onClick={() => setNaming("")}>
              <Icon icon={Add01Icon} /> New property
            </button>
          ) : (
            <form
              className="menu-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!naming.trim()) return;
                onNewProperty(naming.trim());
                setNaming(null);
              }}
            >
              <input autoFocus className="input" placeholder="Property name, then Enter" value={naming} onChange={(e) => setNaming(e.target.value)} />
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function AddColumnButton({ hidden, onAdd }: { hidden: Col[]; onAdd: (k: string) => void }) {
  const pop = usePopover();
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="icon-btn icon-btn-xs" aria-label="Add a column" onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={Add01Icon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 26, left: 0, fontWeight: 400 }}>
          <div className="menu-label">Add a column</div>
          {hidden.length === 0 && <div className="pop-empty">Every column is already shown.</div>}
          {hidden.map((c) => (
            <button key={c.key} className="menu-item" role="menuitem" onClick={() => (onAdd(c.key), pop.setOpen(false))}>
              {c.hermes ? <HermesLogo size={14} /> : <Icon icon={Note01Icon} />} {c.label}
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

/* ---------------- Row menu (screen 02) ---------------- */
function RowMenu({
  a,
  views,
  onOpen,
  onFull,
  onAsk,
  onOwner,
  onAddToView,
  onCopy,
  onDelete,
}: {
  a: Account;
  views: View[];
  onOpen: () => void;
  onFull: () => void;
  onAsk: () => void;
  onOwner: (o: string) => void;
  onAddToView: (id: string) => void;
  onCopy: () => void;
  onDelete: () => void;
}) {
  const pop = usePopover();
  const [sub, setSub] = useState<"owner" | "view" | null>(null);
  const run = (f: () => void) => () => {
    f();
    pop.setOpen(false);
    setSub(null);
  };
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className={`icon-btn icon-btn-sm row-check ${pop.open ? "is-on" : ""}`} aria-label={`More actions for ${a.name}`} onClick={() => (pop.setOpen(!pop.open), setSub(null))}>
        <Icon icon={MoreHorizontalIcon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" aria-label={`Actions for ${a.name}`} style={{ top: 26, left: -4, width: 220 }}>
          {sub === null && (
            <>
              <button className="menu-item" role="menuitem" onClick={run(onOpen)}>
                <Icon icon={ViewIcon} /> <span style={{ flex: 1 }}>Open preview</span> <span className="kbd">Space</span>
              </button>
              <button className="menu-item" role="menuitem" onClick={run(onFull)}>
                <Icon icon={ArrowExpand01Icon} /> Open full page
              </button>
              <button className="menu-item" role="menuitem" onClick={run(onAsk)}>
                <HermesLogo size={14} /> Ask Hermes about {a.name}
              </button>
              <div className="menu-divider" />
              <button className="menu-item" role="menuitem" onClick={() => setSub("owner")}>
                <Icon icon={UserGroupIcon} /> Assign owner
              </button>
              <button className="menu-item" role="menuitem" onClick={() => setSub("view")}>
                <Icon icon={Database01Icon} /> Add to view
              </button>
              <button className="menu-item" role="menuitem" onClick={run(onCopy)}>
                <Icon icon={Link01Icon} /> Copy link
              </button>
              <div className="menu-divider" />
              <button className="menu-item danger" role="menuitem" onClick={run(onDelete)}>
                <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete account
              </button>
            </>
          )}
          {sub === "owner" && (
            <>
              <div className="menu-label">Assign owner</div>
              {OWNERS.map((o) => (
                <button key={o} className="menu-item" role="menuitem" data-active={o === a.owner} onClick={run(() => onOwner(o))}>
                  <PersonPill name={o} />
                  {o === a.owner && <Icon icon={Tick02Icon} />}
                </button>
              ))}
            </>
          )}
          {sub === "view" && (
            <>
              <div className="menu-label">Add to view</div>
              {views.map((v) => (
                <button key={v.id} className="menu-item" role="menuitem" onClick={run(() => onAddToView(v.id))}>
                  <Icon icon={LeftToRightListBulletIcon} /> {v.name}
                </button>
              ))}
              <button className="menu-item" role="menuitem" onClick={run(() => onAddToView("new"))}>
                <Icon icon={Add01Icon} /> New view with {a.name}
              </button>
            </>
          )}
        </div>
      )}
    </span>
  );
}

function BulkOwner({ onPick }: { onPick: (o: string) => void }) {
  const pop = usePopover();
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="bulk-btn" onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={UserGroupIcon} color="currentColor" /> Assign owner
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ bottom: 36, left: 0 }}>
          {OWNERS.map((o) => (
            <button key={o} className="menu-item" role="menuitem" onClick={() => (onPick(o), pop.setOpen(false))}>
              <PersonPill name={o} />
            </button>
          ))}
        </div>
      )}
    </span>
  );
}
