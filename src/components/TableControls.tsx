"use client";

/*
 * Sort and filter controls for list pages (Figma screens 11-14, C07).
 * Each table describes its columns as Fields; these controls only know
 * about Fields, so Accounts, Contacts and Deals share them.
 */
import { useMemo, useState } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  ArrangeByLettersAZIcon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowUpDownIcon,
  Cancel01Icon,
  Delete02Icon,
  DragDropVerticalIcon,
  Menu06Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HermesLogo, Icon } from "./ui";
import { usePopover } from "./Overlay";

export type Field<T> = {
  key: string;
  label: string;
  icon: IconSvgElement;
  type: "enum" | "number" | "text";
  get: (row: T) => string | number;
  /** Fixed option list for enum fields; otherwise taken from the rows. */
  options?: string[];
  /** For "is at least" on banded values such as headcount. */
  num?: (row: T) => number;
  /** Cascading filter menu (C07): the group heading, a line under each option, and a footnote. */
  group?: string;
  hints?: Record<string, string>;
  dots?: Record<string, string>;
  note?: string;
};

export type Filter = { key: string; values: string[]; num?: number; text?: string; op: "any" | "atLeast" | "atMost" | "contains" };
export type Sort = { key: string; dir: "asc" | "desc" };

const OP_LABEL: Record<Filter["op"], string> = { any: "is any of", atLeast: "is at least", atMost: "is at most", contains: "contains" };

export function applyFilters<T>(rows: T[], fields: Field<T>[], filters: Filter[]) {
  return rows.filter((r) =>
    filters.every((f) => {
      const field = fields.find((x) => x.key === f.key);
      if (!field) return true;
      if (field.type === "enum") return f.values.length === 0 || f.values.includes(String(field.get(r)));
      if (field.type === "number") {
        if (f.num == null || Number.isNaN(f.num)) return true;
        const v = field.num ? field.num(r) : Number(field.get(r));
        return f.op === "atMost" ? v <= f.num : v >= f.num;
      }
      return !f.text || String(field.get(r)).toLowerCase().includes(f.text.toLowerCase());
    }),
  );
}

export function applySorts<T>(rows: T[], fields: Field<T>[], sorts: Sort[]) {
  if (!sorts.length) return rows;
  return [...rows].sort((a, b) => {
    for (const s of sorts) {
      const field = fields.find((x) => x.key === s.key);
      if (!field) continue;
      const va = field.num ? field.num(a) : field.get(a);
      const vb = field.num ? field.num(b) : field.get(b);
      const c = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
      if (c !== 0) return s.dir === "asc" ? c : -c;
    }
    return 0;
  });
}

function optionsFor<T>(field: Field<T>, rows: T[]) {
  const base = field.options ?? [...new Set(rows.map((r) => String(field.get(r))))];
  return base.map((o) => ({ value: o, count: rows.filter((r) => String(field.get(r)) === o).length }));
}

/* ---------------- Sort (screen 14) ---------------- */
export function SortButton<T>({ fields, sorts, onChange }: { fields: Field<T>[]; sorts: Sort[]; onChange: (s: Sort[]) => void }) {
  const pop = usePopover();
  const set = (i: number, patch: Partial<Sort>) => onChange(sorts.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const unused = fields.filter((f) => !sorts.some((s) => s.key === f.key));
  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className={`btn btn-secondary ${sorts.length ? "is-on" : ""}`} aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={ArrangeByLettersAZIcon} /> Sort
        {sorts.length > 0 && <span className="btn-count">{sorts.length}</span>}
      </button>
      {pop.open && (
        <div className="popover sort-pop" role="dialog" aria-label="Sort">
          <div className="menu-label">Sort by</div>
          {sorts.length === 0 && <div className="pop-empty">No sorting. Rows show in the order they were added.</div>}
          {sorts.map((s, i) => {
            const field = fields.find((f) => f.key === s.key)!;
            const text = field.type !== "number";
            return (
              <div key={s.key} className="sort-row">
                <Icon icon={DragDropVerticalIcon} color="var(--crm-icon-muted)" />
                <label className="select-btn">
                  <Icon icon={field.icon} />
                  <select aria-label="Sort field" value={s.key} onChange={(e) => set(i, { key: e.target.value })}>
                    {[field, ...unused].map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <Icon icon={ArrowDown01Icon} />
                </label>
                <label className="select-btn narrow">
                  <Icon icon={ArrowUpDownIcon} />
                  <select aria-label="Sort direction" value={s.dir} onChange={(e) => set(i, { dir: e.target.value as Sort["dir"] })}>
                    <option value="asc">{text ? "A → Z" : "Ascending"}</option>
                    <option value="desc">{text ? "Z → A" : "Descending"}</option>
                  </select>
                  <Icon icon={ArrowDown01Icon} />
                </label>
                <button className="icon-btn icon-btn-sm" aria-label={`Remove sort by ${field.label}`} onClick={() => onChange(sorts.filter((_, j) => j !== i))}>
                  <Icon icon={Cancel01Icon} />
                </button>
              </div>
            );
          })}
          {unused.length > 0 && (
            <button
              className="btn btn-subtle btn-sm"
              onClick={() => onChange([...sorts, { key: unused[0].key, dir: unused[0].type === "number" ? "desc" : "asc" }])}
            >
              <Icon icon={Add01Icon} /> Add sort
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- Filters: pick a field (screen 11) ---------------- */
export function FilterButton<T>({
  fields,
  rows,
  filters,
  onChange,
  onEdit,
  noun,
  pop: shared,
}: {
  fields: Field<T>[];
  rows: T[];
  filters: Filter[];
  onChange: (f: Filter[]) => void;
  onEdit: (key: string) => void;
  noun: string;
  /** Pass a popover from usePopover() so "Add filter" can open this menu. */
  pop?: ReturnType<typeof usePopover>;
}) {
  const own = usePopover();
  const pop = shared ?? own;
  const [q, setQ] = useState("");
  const shown = fields.filter((f) => f.label.toLowerCase().includes(q.toLowerCase()));

  const addField = (f: Field<T>) => {
    if (!filters.some((x) => x.key === f.key)) {
      onChange([...filters, { key: f.key, values: [], op: f.type === "enum" ? "any" : f.type === "number" ? "atLeast" : "contains" }]);
    }
    pop.setOpen(false);
    setQ("");
    onEdit(f.key);
  };

  // "Describe a filter to Hermes": match the words against every option.
  const describe = () => {
    const words = q.toLowerCase().trim();
    if (!words) return;
    const next = [...filters];
    for (const f of fields.filter((x) => x.type === "enum")) {
      const hits = optionsFor(f, rows)
        .map((o) => o.value)
        .filter((v) => words.includes(v.toLowerCase()) || v.toLowerCase().includes(words.replace(/s$/, "")));
      if (hits.length) {
        const i = next.findIndex((x) => x.key === f.key);
        if (i >= 0) next[i] = { ...next[i], values: [...new Set([...next[i].values, ...hits])] };
        else next.push({ key: f.key, op: "any", values: hits });
      }
    }
    if (next.length !== filters.length || JSON.stringify(next) !== JSON.stringify(filters)) {
      onChange(next);
      pop.setOpen(false);
      setQ("");
    }
  };

  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-secondary" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={Menu06Icon} /> Filters
      </button>
      {pop.open && (
        <div className="popover filter-pop" role="dialog" aria-label="Filter by">
          <div className="pop-search">
            <Icon icon={Search01Icon} color="var(--crm-icon-muted)" />
            <input
              autoFocus
              placeholder="Filter by…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (shown[0]) addField(shown[0]);
                  else describe();
                }
                // ⌘K here means "Describe a filter to Hermes" (the hint below), not the app-wide menu.
                if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                  e.preventDefault();
                  e.nativeEvent.stopImmediatePropagation();
                  describe();
                }
              }}
            />
          </div>
          {shown.map((f) => (
            <button key={f.key} className="menu-item" onClick={() => addField(f)}>
              <Icon icon={f.icon} /> {f.label}
            </button>
          ))}
          {shown.length === 0 && <div className="pop-empty">No field called “{q}”. Press Enter to let Hermes match it.</div>}
          <div className="menu-divider" />
          <button className="menu-item" onClick={describe} title={`Type what you want, for example "design tools", then press this`}>
            <HermesLogo size={14} /> <span style={{ flex: 1 }}>Describe a filter to Hermes</span>
            <span className="kbd">⌘K</span>
          </button>
          <span className="sr-only">{`Filters ${noun}`}</span>
        </div>
      )}
    </div>
  );
}

/* ---------------- Active filter chips (screens 12-13) ---------------- */
export function FilterChips<T>({
  fields,
  rows,
  filters,
  onChange,
  editing,
  setEditing,
  onAdd,
}: {
  fields: Field<T>[];
  rows: T[];
  filters: Filter[];
  onChange: (f: Filter[]) => void;
  editing: string | null;
  setEditing: (k: string | null) => void;
  onAdd?: () => void;
}) {
  const set = (key: string, patch: Partial<Filter>) => onChange(filters.map((f) => (f.key === key ? { ...f, ...patch } : f)));
  const remove = (key: string) => {
    onChange(filters.filter((f) => f.key !== key));
    if (editing === key) setEditing(null);
  };
  return (
    <>
      {filters.map((f) => {
        const field = fields.find((x) => x.key === f.key);
        if (!field) return null;
        const value =
          field.type === "enum" ? (f.values.length ? f.values.join(", ") : "…") : field.type === "number" ? (f.num ?? "…") : f.text || "…";
        return (
          <FilterChip
            key={f.key}
            open={editing === f.key}
            setOpen={(o) => setEditing(o ? f.key : null)}
            field={field}
            filter={f}
            rows={rows}
            value={String(value)}
            onSet={(p) => set(f.key, p)}
            onRemove={() => remove(f.key)}
          />
        );
      })}
      {filters.length > 0 && onAdd && (
        <button className="btn btn-subtle" onClick={onAdd}>
          <Icon icon={Add01Icon} /> Add filter
        </button>
      )}
    </>
  );
}

function FilterChip<T>({
  open,
  setOpen,
  field,
  filter,
  rows,
  value,
  onSet,
  onRemove,
}: {
  open: boolean;
  setOpen: (o: boolean) => void;
  field: Field<T>;
  filter: Filter;
  rows: T[];
  value: string;
  onSet: (p: Partial<Filter>) => void;
  onRemove: () => void;
}) {
  const [q, setQ] = useState("");
  const opts = useMemo(() => optionsFor(field, rows), [field, rows]);
  const ops: Filter["op"][] = field.type === "enum" ? ["any"] : field.type === "number" ? ["atLeast", "atMost"] : ["contains"];
  return (
    <div
      className="pop-anchor"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <div className="filter-chip">
        <button className="filter-chip-main" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="seg">
            <Icon icon={field.icon} /> {field.label}
          </span>
          <span className="seg op">{OP_LABEL[filter.op]}</span>
          <span className="seg val">{value}</span>
        </button>
        <button className="seg x" aria-label={`Remove ${field.label} filter`} onClick={onRemove}>
          <Icon icon={Cancel01Icon} size={12} />
        </button>
      </div>
      {open && (
        <div className="popover chip-pop" role="dialog" aria-label={`${field.label} filter`} tabIndex={-1}>
          <div className="chip-pop-head">
            <span className="t-label">{field.label}</span>
            <label className="select-btn ghost">
              <select aria-label="Condition" value={filter.op} onChange={(e) => onSet({ op: e.target.value as Filter["op"] })}>
                {ops.map((o) => (
                  <option key={o} value={o}>
                    {OP_LABEL[o]}
                  </option>
                ))}
              </select>
              <Icon icon={ArrowDown01Icon} />
            </label>
            <span style={{ flex: 1 }} />
            <button className="icon-btn icon-btn-sm" aria-label="Delete filter" onClick={onRemove}>
              <Icon icon={Delete02Icon} />
            </button>
          </div>
          {field.type === "enum" && (
            <>
              <div className="pop-search">
                <Icon icon={Search01Icon} color="var(--crm-icon-muted)" />
                <input autoFocus placeholder={`Search ${field.label.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <div className="chip-options">
                {opts
                  .filter((o) => o.value.toLowerCase().includes(q.toLowerCase()))
                  .map((o) => {
                    const on = filter.values.includes(o.value);
                    return (
                      <label key={o.value} className="menu-item">
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={on}
                          onChange={() => onSet({ values: on ? filter.values.filter((v) => v !== o.value) : [...filter.values, o.value] })}
                        />
                        <span style={{ flex: 1 }}>{o.value}</span>
                        <span className="t-secondary">{o.count}</span>
                      </label>
                    );
                  })}
              </div>
            </>
          )}
          {field.type === "number" && (
            <input
              autoFocus
              className="input"
              type="number"
              placeholder="Enter a number"
              value={filter.num ?? ""}
              onChange={(e) => onSet({ num: e.target.value === "" ? undefined : Number(e.target.value) })}
            />
          )}
          {field.type === "text" && (
            <input autoFocus className="input" placeholder="Type to match" value={filter.text ?? ""} onChange={(e) => onSet({ text: e.target.value })} />
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- Cascading filter menu (C07, Deals) ---------------- */
/** Groups on the left ("Hermes signals", "Deal"); hovering a field opens its options on the right. */
export function CascadeFilterButton<T>({
  fields,
  rows,
  filters,
  onChange,
}: {
  fields: Field<T>[];
  rows: T[];
  filters: Filter[];
  onChange: (f: Filter[]) => void;
}) {
  const pop = usePopover();
  const [active, setActive] = useState<string | null>(null);
  const groups = [...new Set(fields.map((f) => f.group ?? ""))];
  const field = fields.find((f) => f.key === active);
  const count = filters.reduce((n, f) => n + f.values.length, 0);

  const toggle = (key: string, value: string) => {
    const cur = filters.find((f) => f.key === key);
    if (!cur) return onChange([...filters, { key, op: "any", values: [value] }]);
    const values = cur.values.includes(value) ? cur.values.filter((v) => v !== value) : [...cur.values, value];
    onChange(values.length ? filters.map((f) => (f.key === key ? { ...f, values } : f)) : filters.filter((f) => f.key !== key));
  };

  return (
    <div className="pop-anchor" {...pop.anchor}>
      <button className={`btn btn-secondary ${count ? "is-on" : ""}`} aria-expanded={pop.open} onClick={() => (pop.setOpen(!pop.open), setActive(null))}>
        <Icon icon={Menu06Icon} /> Filters
        {count > 0 && <span className="btn-count">{count}</span>}
      </button>
      {pop.open && (
        <div className="cascade">
          <div className="popover cascade-main" role="menu" aria-label="Filter by">
            {groups.map((g, gi) => (
              <div key={g}>
                {gi > 0 && <div className="menu-divider" />}
                {g && <div className="menu-label">{g}</div>}
                {fields
                  .filter((f) => (f.group ?? "") === g)
                  .map((f) => {
                    const n = filters.find((x) => x.key === f.key)?.values.length ?? 0;
                    return (
                      <button
                        key={f.key}
                        role="menuitem"
                        aria-haspopup="menu"
                        aria-expanded={active === f.key}
                        className="menu-item"
                        data-active={active === f.key}
                        onMouseEnter={() => setActive(f.key)}
                        onFocus={() => setActive(f.key)}
                        onClick={() => setActive(f.key)}
                      >
                        <Icon icon={f.icon} />
                        <span style={{ flex: 1 }}>{f.label}</span>
                        {n > 0 && <span className="btn-count">{n}</span>}
                        <Icon icon={ArrowRight01Icon} color="var(--crm-icon-muted)" />
                      </button>
                    );
                  })}
              </div>
            ))}
            {filters.length > 0 && (
              <>
                <div className="menu-divider" />
                <button className="menu-item" onClick={() => onChange([])}>
                  <Icon icon={Cancel01Icon} /> Clear filters
                </button>
              </>
            )}
          </div>
          {field && (
            <div className="popover cascade-sub" role="menu" aria-label={field.label}>
              {optionsFor(field, rows).map((o) => {
                const on = filters.find((x) => x.key === field.key)?.values.includes(o.value) ?? false;
                return (
                  <label key={o.value} className={`menu-item cascade-opt ${field.hints ? "tall" : ""}`} data-active={on}>
                    <input type="checkbox" className="checkbox" checked={on} onChange={() => toggle(field.key, o.value)} />
                    <span className="cascade-text">
                      <span className="row-inline">
                        {field.dots?.[o.value] && <span className="dot" style={{ background: field.dots[o.value] }} />}
                        {o.value}
                      </span>
                      {field.hints?.[o.value] && <span className="t-secondary hint">{field.hints[o.value]}</span>}
                    </span>
                    {!field.hints && <span className="t-secondary count">{o.count}</span>}
                  </label>
                );
              })}
              {field.note && (
                <>
                  <div className="menu-divider" />
                  <div className="cascade-note">
                    <HermesLogo size={12} /> {field.note}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
