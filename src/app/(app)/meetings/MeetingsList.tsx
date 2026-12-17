"use client";

/* M01: meetings grouped by day, with a date range menu and Filters. */
import Link from "next/link";
import { useState } from "react";
import { ArrowDown01Icon, Building03Icon, Calendar03Icon, CheckmarkCircle02Icon, Video01Icon } from "@hugeicons/core-free-icons";
import { Avatar, CompanyLogo, Icon, Tag } from "@/components/ui";
import { usePopover } from "@/components/Overlay";
import { CascadeFilterButton, applyFilters, type Field, type Filter } from "@/components/TableControls";
import { meetings, type Meeting } from "@/lib/data/meetings";

const prepHue = { "Prep ready": "green", Prepping: "blue", "Needs input": "amber", "Notes ready": "purple" } as const;

// Demo calendar: today is Monday 14 Dec.
const dayNum = (m: Meeting) => Number(m.day.match(/(\d+) Dec/)?.[1] ?? 0);
const RANGES = [
  { id: "today", label: "Today", test: (m: Meeting) => dayNum(m) === 14 },
  { id: "week", label: "This week", test: (m: Meeting) => dayNum(m) >= 14 && dayNum(m) <= 20 },
  { id: "last", label: "Last week", test: (m: Meeting) => dayNum(m) >= 7 && dayNum(m) < 14 },
  { id: "all", label: "All meetings", test: () => true },
];
const FIELDS: Field<Meeting>[] = [
  { key: "status", label: "Prep status", icon: CheckmarkCircle02Icon, type: "enum", options: ["Prep ready", "Prepping", "Needs input", "Notes ready"], get: (m) => m.status },
  { key: "account", label: "Account", icon: Building03Icon, type: "enum", get: (m) => m.account },
];

export function MeetingsList() {
  const [range, setRange] = useState("week");
  const [filters, setFilters] = useState<Filter[]>([]);
  const pop = usePopover();
  const r = RANGES.find((x) => x.id === range)!;
  const shown = applyFilters(meetings.filter(r.test), FIELDS, filters);
  const days = [...new Set(shown.map((m) => m.day))];
  const firstToday = meetings.find((m) => dayNum(m) === 14);

  return (
    <>
      <div className="header-bar">
        <div className="header-group">
          <div className="pop-anchor" {...pop.anchor}>
            <button className="btn btn-secondary" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
              <Icon icon={Calendar03Icon} /> {r.label} <Icon icon={ArrowDown01Icon} />
            </button>
            {pop.open && (
              <div className="menu" role="menu" style={{ top: 34, left: 0, width: 200 }}>
                {RANGES.map((x) => (
                  <button key={x.id} className="menu-item" role="menuitem" data-active={x.id === range} onClick={() => (setRange(x.id), pop.setOpen(false))}>
                    <span style={{ flex: 1 }}>{x.label}</span>
                    <span className="t-secondary">{meetings.filter(x.test).length}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <CascadeFilterButton fields={FIELDS} rows={meetings} filters={filters} onChange={setFilters} />
        </div>
      </div>
      <div className="page-scroll">
        {days.length === 0 && (
          <div className="no-results">
            <p className="t-secondary">No meetings {r.label === "All meetings" ? "" : r.label.toLowerCase()} match these filters.</p>
            <button className="btn btn-secondary" onClick={() => (setFilters([]), setRange("all"))}>
              Show all meetings
            </button>
          </div>
        )}
        {days.map((day) => (
          <section key={day}>
            <div className="day-label">{day}</div>
            {shown
              .filter((m) => m.day === day)
              .map((m) => (
                <div key={m.id} className="list-row">
                  <span style={{ width: 92, flexShrink: 0 }} className="t-secondary">
                    {m.time}
                  </span>
                  <span style={{ width: 3, alignSelf: "stretch", borderRadius: 2, background: `var(--crm-tag-${prepHue[m.status]}-fg)` }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: "var(--crm-text-heading)", fontWeight: 500 }}>{m.title}</div>
                    <div className="t-secondary t-caption" style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 4 }}>
                      <CompanyLogo name={m.account} colour={m.logo} /> {m.account}
                    </div>
                  </div>
                  <span style={{ display: "flex" }}>
                    {m.people.map((p, j) => (
                      <span key={p} style={{ marginLeft: j ? -4 : 0, borderRadius: "50%", boxShadow: "0 0 0 2px var(--crm-bg-surface)" }}>
                        <Avatar name={p} size={20} />
                      </span>
                    ))}
                  </span>
                  <Tag hue={prepHue[m.status]}>{m.status}</Tag>
                  {m.id === firstToday?.id ? (
                    <a className="btn btn-primary" href="https://meet.google.com/" target="_blank" rel="noreferrer">
                      <Icon icon={Video01Icon} color="var(--crm-icon-on-inverse)" /> Join
                    </a>
                  ) : (
                    <Link href={`/meetings/${m.id}`} className="btn btn-secondary">
                      {m.status === "Notes ready" ? "Open notes" : "Open prep"}
                    </Link>
                  )}
                </div>
              ))}
          </section>
        ))}
      </div>
    </>
  );
}
