"use client";

/*
 * Pieces shared by the account side panel (04 v2, 05 v2) and the full
 * account page (06 v2): source icons, client plan, tasks, details, people,
 * deals, activity and files.
 */
import { useState } from "react";
import {
  Add01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  DollarCircleIcon,
  File01Icon,
  Globe02Icon,
  Location01Icon,
  Mail01Icon,
  MoreHorizontalIcon,
  Note01Icon,
  Tag01Icon,
  UserGroupIcon,
  UserIcon,
  Calendar04Icon,
  Linkedin01Icon,
  Upload01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Avatar, HermesLogo, Icon, PersonPill, Tag } from "@/components/ui";
import { usePopover } from "@/components/Overlay";
import { categoryHue, money, type Account } from "@/lib/data/accounts";
import type { AccountDetails, ActivityItem, ActivityKind, Person, Task } from "@/lib/data/account-details";

/* Gmail, Slack, Google Calendar and LinkedIn: what Hermes reads for this account. */
export function SourceIcons() {
  const src = [
    { name: "Gmail", file: "google.svg", w: 15, h: 15 },
    { name: "Slack", file: "slack.svg", w: 24, h: 24 },
    { name: "Google Calendar", file: "gcal.svg", w: 15, h: 16 },
    { name: "LinkedIn", file: "linkedin.svg", w: 13.5, h: 15 },
  ];
  return (
    <span className="source-stack" aria-label="Hermes reads Gmail, Slack, Google Calendar and LinkedIn for this account">
      {src.map((s) => (
        <span key={s.name} className="source-dot" title={s.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/sources/${s.file}`} alt="" width={s.w} height={s.h} />
        </span>
      ))}
    </span>
  );
}

export function PropertyChip({ icon, children }: { icon: IconSvgElement; children: React.ReactNode }) {
  return (
    <span className="prop-chip">
      <Icon icon={icon} /> {children}
    </span>
  );
}

export function AccountChips({ a, withOwnerName }: { a: Account; withOwnerName?: boolean }) {
  return (
    <div className="prop-chips">
      <PropertyChip icon={CheckmarkCircle02Icon}>{a.status}</PropertyChip>
      {a.retainer ? <PropertyChip icon={DollarCircleIcon}>{`${money(a.retainer)} / mo${withOwnerName ? " retainer" : ""}`}</PropertyChip> : null}
      {a.renews ? <PropertyChip icon={Calendar04Icon}>Renews {a.renews}</PropertyChip> : null}
      {withOwnerName ? (
        <PropertyChip icon={UserIcon}>{a.owner}</PropertyChip>
      ) : (
        <span title={`Owner: ${a.owner}`}>
          <Avatar name={a.owner} size={20} />
        </span>
      )}
    </div>
  );
}

export function SectionHeader({ title, count, meta, onAdd, addLabel }: { title: string; count?: number; meta?: string; onAdd?: () => void; addLabel?: string }) {
  return (
    <div className="section-head">
      <span className="t-label">{title}</span>
      {count != null && <span className="count">{count}</span>}
      <span style={{ flex: 1 }} />
      {meta && <span className="meta">{meta}</span>}
      {onAdd && (
        <button className="icon-btn" aria-label={addLabel ?? `Add to ${title}`} onClick={onAdd}>
          <Icon icon={Add01Icon} />
        </button>
      )}
    </div>
  );
}

export function ClientPlan({ plan }: { plan: AccountDetails["plan"] }) {
  return (
    <div className="plan">
      <SectionHeader title="Client plan" meta={plan.updated} />
      <p>
        <b>Goal</b>
        {"  "}
        {plan.goal}
      </p>
      <p>
        <b>Status</b>
        {"  "}
        {plan.status}
      </p>
      <p>
        <b>Done when</b>
        {"  "}
        {plan.done}
      </p>
    </div>
  );
}

export function TaskList({ tasks, onToggle, flat }: { tasks: Task[]; onToggle: (id: string) => void; flat?: boolean }) {
  return (
    <div className={flat ? "task-list flat" : "task-list"}>
      {tasks.map((t, i) => (
        <div key={t.id}>
          {i > 0 && !flat && <div className="divider" />}
          <div className={`acct-task ${t.done ? "done" : ""}`}>
            <button className="task-tick" role="checkbox" aria-checked={t.done} aria-label={t.label} onClick={() => onToggle(t.id)}>
              {t.done && <Icon icon={CheckmarkCircle02Icon} size={16} color="var(--crm-icon-muted)" />}
            </button>
            <span className="label">{t.label}</span>
            <span className="due">{t.due}</span>
            <Avatar name={t.who} />
          </div>
        </div>
      ))}
    </div>
  );
}

type Row = { icon: IconSvgElement; label: string; value: React.ReactNode };

export function detailRows(a: Account, d: AccountDetails, all: boolean, onOwner?: (o: string) => void): Row[] {
  const rows: Row[] = [
    {
      icon: UserIcon,
      label: "Owner",
      value: onOwner ? <OwnerPicker owner={a.owner} onPick={onOwner} /> : <PersonPill name={a.owner} />,
    },
    { icon: Mail01Icon, label: "Last touch", value: a.lastTouch },
    { icon: Tag01Icon, label: "Industry", value: <Tag hue={categoryHue[a.category] ?? "grey"}>{a.category}</Tag> },
    { icon: UserGroupIcon, label: "Headcount", value: a.headcount },
  ];
  if (!all) return rows;
  return [
    ...rows,
    { icon: CheckmarkCircle02Icon, label: "Status", value: a.status },
    { icon: DollarCircleIcon, label: "Revenue", value: money(a.revenue) },
    { icon: DollarCircleIcon, label: "Last funding", value: a.funding ? `${money(a.funding)} · ${a.fundingYear}` : a.fundingYear },
    { icon: Globe02Icon, label: "Domain", value: <a className="link" href={`https://${a.domain}`} target="_blank" rel="noreferrer">{a.domain}</a> },
    { icon: Location01Icon, label: "Location", value: d.location },
    { icon: UserIcon, label: "Primary contact", value: <PersonPill name={a.contact} /> },
    { icon: Linkedin01Icon, label: "LinkedIn", value: <a className="link" href={`https://www.linkedin.com${d.linkedin}`} target="_blank" rel="noreferrer">{d.linkedin}</a> },
    { icon: Globe02Icon, label: "Source", value: <span className="row-inline"><HermesLogo size={14} /> {d.source}</span> },
    { icon: Calendar03Icon, label: "Created", value: a.created },
  ];
}

/** The right rail on the full account page (06 v2) shows these, in this order. */
export const RAIL_DETAILS = ["Industry", "Location", "Headcount", "Revenue", "LinkedIn", "Source", "Created"];

export function OwnerPicker({ owner, onPick }: { owner: string; onPick: (o: string) => void }) {
  const pop = usePopover();
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="person-pill as-btn" onClick={() => pop.setOpen(!pop.open)} aria-label={`Owner: ${owner}. Change owner`}>
        <Avatar name={owner} />
        <span className="truncate">{owner}</span>
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 28, left: 0 }}>
          <div className="menu-label">Assign owner</div>
          {OWNERS.map((o) => (
            <button
              key={o}
              className="menu-item"
              role="menuitem"
              data-active={o === owner}
              onClick={() => {
                onPick(o);
                pop.setOpen(false);
              }}
            >
              <Avatar name={o} /> {o}
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

export const OWNERS = ["Joseph Maiwada", "Ada Nwosu", "Tom Briggs"];

export function DetailList({ rows }: { rows: Row[] }) {
  return (
    <div className="detail-list">
      {rows.map((r) => (
        <div key={r.label} className="property-row">
          <span className="k">
            <Icon icon={r.icon} color="var(--crm-icon-muted)" /> {r.label}
          </span>
          <span className="v">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

export function PeopleList({ people, onRemove, compact }: { people: Person[]; onRemove?: (name: string) => void; compact?: boolean }) {
  return (
    <div className={compact ? "people-list compact" : "people-list"}>
      {people.map((p) => (
        <PersonRow key={p.name} p={p} onRemove={onRemove} compact={compact} />
      ))}
    </div>
  );
}

function PersonRow({ p, onRemove, compact }: { p: Person; onRemove?: (name: string) => void; compact?: boolean }) {
  const pop = usePopover();
  const email = `${p.name.split(" ")[0].toLowerCase()}@example.com`;
  if (compact)
    return (
      <div className="person-row compact">
        <Avatar name={p.name} size={28} />
        <span className="who">
          <span className="name">{p.name}</span>
          <span className="t-secondary">{[p.title, p.role].filter(Boolean).join(" · ")}</span>
        </span>
      </div>
    );
  return (
    <div className={`person-row ${pop.open ? "is-open" : ""}`}>
      <Avatar name={p.name} size={18} />
      <span className="name">{p.name}</span>
      <span className="title">{p.title}</span>
      {p.role && <span className="role">{p.role}</span>}
      <span style={{ flex: 1 }} />
      <span className="pop-anchor" {...pop.anchor}>
        <button className="icon-btn row-more" aria-label={`More for ${p.name}`} onClick={() => pop.setOpen(!pop.open)}>
          <Icon icon={MoreHorizontalIcon} />
        </button>
        {pop.open && (
          <div className="menu" role="menu" style={{ top: 30, right: 0 }}>
            <a className="menu-item" role="menuitem" href={`mailto:${email}`} onClick={() => pop.setOpen(false)}>
              <Icon icon={Mail01Icon} /> Email {p.name.split(" ")[0]}
            </a>
            {onRemove && (
              <button
                className="menu-item danger"
                role="menuitem"
                onClick={() => {
                  onRemove(p.name);
                  pop.setOpen(false);
                }}
              >
                <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Remove from account
              </button>
            )}
          </div>
        )}
      </span>
    </div>
  );
}

export function DealList({ deals, page }: { deals: AccountDetails["deals"]; page?: boolean }) {
  return (
    <div className="deal-list">
      {deals.map((d) => (
        <div key={d.title} className="deal-line">
          <Icon icon={DollarCircleIcon} />
          <span className="title">{d.title}</span>
          {page && <span className="t-secondary close">{d.close}</span>}
          <Tag hue={d.hue}>{d.stage}</Tag>
          <span className="value">{d.value}</span>
        </div>
      ))}
    </div>
  );
}

const KIND_ICON: Record<ActivityKind, IconSvgElement> = {
  hermes: Note01Icon,
  email: Mail01Icon,
  meeting: Calendar03Icon,
  slack: UserGroupIcon,
  deal: DollarCircleIcon,
  note: Note01Icon,
};

export function ActivityIcon({ kind }: { kind: ActivityKind }) {
  if (kind === "hermes") return <HermesLogo size={14} />;
  if (kind === "slack")
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/sources/slack.svg" alt="" width={20} height={20} style={{ margin: -3 }} />
    );
  return <Icon icon={KIND_ICON[kind]} />;
}

export function ActivityLine({ item, inline }: { item: ActivityItem; inline?: boolean }) {
  return (
    <div className={`activity-line ${inline ? "inline" : ""}`}>
      <span className="ico">
        <ActivityIcon kind={item.kind} />
      </span>
      <span className="body">
        <span>
          <b>{item.who}</b> {item.text}
          {inline && item.sub ? ` · ${item.sub.replace(/^Waiting/, "waiting")}` : ""}
        </span>
        {!inline && item.sub && <span className="sub">{item.sub}</span>}
      </span>
      <span className="when">{item.when}</span>
    </div>
  );
}

export const ACTIVITY_FILTERS: { label: string; kinds: ActivityKind[] | null; icon?: IconSvgElement }[] = [
  { label: "All", kinds: null },
  { label: "Email", kinds: ["email"], icon: Mail01Icon },
  { label: "Meetings", kinds: ["meeting"], icon: Calendar03Icon },
  { label: "Notes", kinds: ["note", "slack", "deal"], icon: Note01Icon },
  { label: "Hermes", kinds: ["hermes"] },
];

export function ActivityFeed({ groups }: { groups: AccountDetails["activity"] }) {
  const [f, setF] = useState(0);
  const kinds = ACTIVITY_FILTERS[f].kinds;
  const shown = groups.map((g) => ({ ...g, items: g.items.filter((i) => !kinds || kinds.includes(i.kind)) })).filter((g) => g.items.length);
  return (
    <>
      <div className="activity-filters" role="tablist" aria-label="Activity type">
        {ACTIVITY_FILTERS.map((x, i) => (
          <button key={x.label} role="tab" aria-selected={f === i} className={`filter-pill ${f === i ? "on" : ""}`} onClick={() => setF(i)}>
            {x.label === "Hermes" ? <HermesLogo size={14} /> : x.icon ? <Icon icon={x.icon} /> : null}
            {x.label}
          </button>
        ))}
      </div>
      {shown.length === 0 && <p className="t-secondary" style={{ padding: "12px 4px" }}>Nothing of this type yet.</p>}
      {shown.map((g) => (
        <div key={g.day} className="section-block activity-group">
          <div className="day">{g.day}</div>
          {g.items.map((i, k) => (
            <ActivityLine key={k} item={i} />
          ))}
        </div>
      ))}
    </>
  );
}

export function FilesList({ files, onUpload }: { files: AccountDetails["files"]; onUpload: (name: string) => void }) {
  return (
    <div className="section-block">
      <SectionHeader title="Files" count={files.length} />
      <div className="files-list">
        {files.map((f) => (
          <div key={f.name} className="file-line">
            <Icon icon={File01Icon} />
            <span className="title">{f.name}</span>
            <span className="t-secondary">
              {f.size} · {f.from}
            </span>
            <span className="when">{f.when}</span>
          </div>
        ))}
      </div>
      <label className="btn btn-secondary upload-btn">
        <Icon icon={Upload01Icon} /> Upload a file
        <input
          type="file"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onUpload(f.name);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );
}

export { Clock01Icon };
