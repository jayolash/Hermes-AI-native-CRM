import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown01Icon, Calendar03Icon, FilterHorizontalIcon, Video01Icon } from "@hugeicons/core-free-icons";
import { AskHermesButton, Avatar, Breadcrumb, CompanyLogo, Icon, Tag } from "@/components/ui";
import { meetings } from "@/lib/data/meetings";

export const metadata: Metadata = { title: "Meetings · Hermes" };

// M01: meetings grouped by day; a 3px bar coloured by prep status.
const prepHue = { "Prep ready": "green", "Prepping": "blue", "Needs input": "amber", "Notes ready": "purple" } as const;

export default function MeetingsPage() {
  const days = [...new Set(meetings.map((m) => m.day))];
  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Meetings" />
        <AskHermesButton />
      </div>
      <div className="header-bar">
        <div className="header-group">
          <button className="btn btn-secondary">
            <Icon icon={Calendar03Icon} /> This week <Icon icon={ArrowDown01Icon} />
          </button>
          <button className="btn btn-secondary">
            <Icon icon={FilterHorizontalIcon} /> Filters
          </button>
        </div>
      </div>
      <div className="page-scroll">
        {days.map((day) => (
          <section key={day}>
            <div className="day-label">{day}</div>
            {meetings
              .filter((m) => m.day === day)
              .map((m, i) => (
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
                  {day === days[0] && i === 0 ? (
                    <button className="btn btn-primary">
                      <Icon icon={Video01Icon} color="var(--crm-icon-on-inverse)" /> Join
                    </button>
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
