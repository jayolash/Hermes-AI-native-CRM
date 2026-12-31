"use client";

/*
 * S08 Activity log: everything Hermes did, what it read to do it, and who
 * approved it. Opens from the blue line on Hermes and permissions (S04).
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckmarkCircle02Icon, Plug01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { AppLogo, Icon, Tag } from "@/components/ui";
import { Modal } from "@/components/Overlay";
import { FilterButton, FilterChips, applyFilters, type Field, type Filter } from "@/components/TableControls";
import { ACTIVITY, APP_LABEL, statusHue, type LogEntry } from "@/lib/data/activity";
import { useToast } from "../../panels";

const FIELDS: Field<LogEntry>[] = [
  { key: "status", label: "Status", icon: CheckmarkCircle02Icon, type: "enum", get: (e) => e.status },
  { key: "app", label: "App", icon: Plug01Icon, type: "enum", get: (e) => APP_LABEL[e.app] ?? e.app },
];

export function ActivityLog() {
  const { say, node } = useToast();
  const [undone, setUndone] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState<Filter[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState<LogEntry | null>(null);

  const entries = useMemo(() => ACTIVITY.map((e) => (undone.includes(e.id) ? { ...e, status: "Undone" as const } : e)), [undone]);
  const shown = applyFilters(entries, FIELDS, filters).filter((e) => `${e.title} ${e.source}`.toLowerCase().includes(q.trim().toLowerCase()));
  const days = [...new Set(shown.map((e) => e.day))];

  const undo = (e: LogEntry) => {
    setUndone((u) => [...u, e.id]);
    say("Undone. Everything is back to how it was", () => setUndone((u) => u.filter((x) => x !== e.id)));
  };

  return (
    <div className="activity-log">
      <nav className="log-crumb" aria-label="Breadcrumb">
        <Link href="/settings/hermes" className="btn-link">
          Hermes and permissions
        </Link>
        <span aria-hidden>/</span>
        <span className="here">Activity log</span>
      </nav>
      <header className="settings-head">
        <h1>Activity log</h1>
        <p>Everything Hermes did, what it read to do it, and who approved it.</p>
      </header>
      <div className="log-tools">
        <label className="search-field">
          <Icon icon={Search01Icon} color="var(--crm-icon-muted)" />
          <input placeholder="Search activity" aria-label="Search activity" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <FilterButton fields={FIELDS} rows={entries} filters={filters} onChange={setFilters} onEdit={setEditing} noun="activity" />
      </div>
      {filters.length > 0 && (
        <div className="log-chips">
          <FilterChips fields={FIELDS} rows={entries} filters={filters} onChange={setFilters} editing={editing} setEditing={setEditing} />
        </div>
      )}
      {days.map((day) => (
        <section key={day}>
          <h2>{day}</h2>
          <div className="settings-block">
            {shown
              .filter((e) => e.day === day)
              .map((e) => (
                <div key={e.id} className="settings-row log-row">
                  <span className="log-tile">
                    <AppLogo app={e.app} />
                  </span>
                  <div className="text">
                    <div>{e.title}</div>
                    <div className="log-source">
                      {e.source} · {e.time}
                    </div>
                  </div>
                  <Tag hue={statusHue[e.status]}>{e.status}</Tag>
                  <span className="log-action">
                    <Action entry={e} onUndo={() => undo(e)} onOpen={() => setOpen(e)} />
                  </span>
                </div>
              ))}
          </div>
        </section>
      ))}
      {shown.length === 0 && <p className="t-secondary">Nothing in the log matches. Try another word or clear the filters.</p>}
      {open && "details" in open.action && (
        <Modal title={open.title} className="perm-modal" width={480} onClose={() => setOpen(null)}>
          <div className="settings-block">
            {open.action.details.map((d) => (
              <div key={d.label} className="settings-row">
                <div className="text reset-change">
                  <div>{d.label}</div>
                  <div className="t-secondary">{d.value}</div>
                </div>
              </div>
            ))}
          </div>
        </Modal>
      )}
      {node}
    </div>
  );
}

function Action({ entry: e, onUndo, onOpen }: { entry: LogEntry; onUndo: () => void; onOpen: () => void }) {
  if ("undo" in e.action)
    return e.status === "Undone" ? null : (
      <button className="btn-link" aria-label={`Undo: ${e.title}`} onClick={onUndo}>
        Undo
      </button>
    );
  if ("href" in e.action)
    return (
      <Link className="btn-link" href={e.action.href} aria-label={`${e.action.label}: ${e.title}`}>
        {e.action.label}
      </Link>
    );
  return (
    <button className="btn-link" aria-label={`Open: ${e.title}`} onClick={onOpen}>
      Open
    </button>
  );
}
