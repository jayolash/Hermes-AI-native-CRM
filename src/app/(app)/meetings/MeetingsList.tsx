"use client";

/* M01: meetings grouped by day, with Upcoming / Past tabs and Schedule. */
import Link from "next/link";
import { useState } from "react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { Avatar, CompanyLogo, Icon, Tag, logoSrc } from "@/components/ui";
import { meetings, type Meeting } from "@/lib/data/meetings";

const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
] as const;

export function MeetingsList() {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const shown = meetings.filter((m) => (tab === "past" ? m.past : !m.past));
  const days = [...new Set(shown.map((m) => m.day))];
  const next = meetings.find((m) => !m.past);

  return (
    <div className="page-scroll">
      <div className="mt-head">
        <h1>Meetings</h1>
        <div className="mt-tabs" role="tablist" aria-label="Meetings">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <a className="btn btn-secondary" href="https://calendar.google.com/calendar/r/eventedit" target="_blank" rel="noreferrer">
          <Icon icon={PlusSignIcon} /> Schedule
        </a>
      </div>
      <div className="mt-days">
        {days.map((day) => {
          const rows = shown.filter((m) => m.day === day);
          return (
            <section key={day} className="mt-day">
              <div className="mt-day-head">
                <Icon icon={PlusSignIcon} />
                <h2>{day}</h2>
                <span className="count">{rows.length}</span>
              </div>
              {rows.map((m) => (
                <MeetingRow key={m.id} m={m} isNext={m.id === next?.id} />
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function MeetingRow({ m, isNext }: { m: Meeting; isNext: boolean }) {
  const [start, end] = m.time.split("–");
  const bar = m.internal ? "var(--crm-border-default)" : `var(--crm-tag-${m.tag.hue}-fg)`;
  return (
    <div className="mt-row">
      <div className="mt-time">
        <span className="start">{start}</span>
        <span className="end">{end}</span>
      </div>
      <span className="mt-bar" style={{ background: bar }} />
      <div className="mt-main">
        <Link href={`/meetings/${m.id}`} className="title">
          {m.title}
        </Link>
        <div className="meta">
          {!m.internal && logoSrc(m.account) && <CompanyLogo name={m.account} colour={m.logo} />}
          <span className="account">{m.account}</span>
          <span className="where">· Google Meet</span>
        </div>
      </div>
      <span className="mt-people">
        {m.people.map((p) => (
          <Avatar key={p} name={p} />
        ))}
      </span>
      <Tag hue={m.tag.hue}>{m.tag.label}</Tag>
      {isNext ? (
        <a className="btn btn-primary" href="https://meet.google.com/" target="_blank" rel="noreferrer">
          Join
        </a>
      ) : (
        <Link href={`/meetings/${m.id}`} className="btn btn-secondary">
          {m.past ? "Open notes" : "Open prep"}
        </Link>
      )}
    </div>
  );
}
