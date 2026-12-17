"use client";

import { useState } from "react";
import { DraftEditor } from "@/components/DraftEditor";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { AskHermesButton, Avatar, Breadcrumb, CompanyLogo, HermesLogo, Icon } from "@/components/ui";
import type { Meeting, MeetingDoc } from "@/lib/data/meetings";

export function MeetingDocView({ meeting, doc }: { meeting: Meeting; doc: MeetingDoc }) {
  const tabs = ["Prep", "Notes", "Transcript"] as const;
  const [tab, setTab] = useState<(typeof tabs)[number]>(doc.decisions ? "Notes" : "Prep");
  const [created, setCreated] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(
    `Hi ${meeting.people[0].split(" ")[0]},\n\nThanks for today. Here’s what we agreed:\n${(doc.decisions ?? []).map((d) => `• ${d}`).join("\n")}\n\nNext steps are in the shared doc.\n\nBest,\nJoseph`,
  );

  return (
    <>
      <div className="header-bar">
        <Breadcrumb trail={["Meetings"]} current={meeting.title} />
        <AskHermesButton />
      </div>
      <div className="brief">
        <div className="brief-main" style={{ padding: "32px 48px" }}>
          <div className="brief-inner" style={{ maxWidth: 720, gap: 20 }}>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 600, color: "var(--crm-text-heading)" }}>{meeting.title}</h1>
              <p className="t-secondary" style={{ marginTop: 4 }}>
                {meeting.day} · {meeting.time}
              </p>
            </div>
            <div className="tabs" role="tablist">
              {tabs.map((t) => (
                <button key={t} className="tab" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
                  {t}
                </button>
              ))}
            </div>
            <p className="t-caption t-secondary" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <HermesLogo size={14} /> Prepared by Hermes from 14 emails, 2 past meetings and the Client plan
            </p>

            {tab === "Prep" && (
              <>
                <Block title="Goal">
                  <p>{doc.goal}</p>
                </Block>
                <Block title="Context">
                  <ul style={{ listStyle: "disc", paddingLeft: 18 }}>
                    {doc.context.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </Block>
                <Block title="Talking points">
                  <ol style={{ paddingLeft: 18, margin: 0 }}>
                    {doc.talking.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ol>
                </Block>
              </>
            )}

            {tab === "Notes" &&
              (doc.decisions ? (
                <>
                  <Block title="Decisions">
                    <ul style={{ listStyle: "disc", paddingLeft: 18 }}>
                      {doc.decisions.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </Block>
                  <Block
                    title="Action items"
                    action={
                      <button className="btn btn-secondary" disabled={created} onClick={() => setCreated(true)}>
                        {created ? (
                          <>
                            <Icon icon={Tick02Icon} /> Tasks created
                          </>
                        ) : (
                          `Create ${doc.actions?.length ?? 0} tasks`
                        )}
                      </button>
                    }
                  >
                    {doc.actions?.map((a) => (
                      <div key={a.label} className="task-row">
                        <span className="task-check" />
                        <span className="label">{a.label}</span>
                        <span className="due">{a.due}</span>
                        <Avatar name={a.owner} />
                      </div>
                    ))}
                  </Block>
                  <Block title="Follow-up email draft">
                    <div className="section-block">
                      {editing ? (
                        <DraftEditor value={draft} onChange={setDraft} onDone={() => setEditing(false)} />
                      ) : (
                        <div className="inner" style={{ whiteSpace: "pre-wrap" }}>
                          {draft}
                        </div>
                      )}
                      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                        <button className={`btn btn-subtle ${editing ? "is-on" : ""}`} onClick={() => setEditing(!editing)}>
                          <HermesLogo /> Edit with Hermes
                        </button>
                        <a
                          className="btn btn-primary"
                          href={`mailto:?subject=${encodeURIComponent(`${meeting.title}: follow-up`)}&body=${encodeURIComponent(draft)}`}
                        >
                          Review and send
                        </a>
                      </div>
                    </div>
                  </Block>
                </>
              ) : (
                <p className="t-secondary">Notes appear here after the meeting.</p>
              ))}

            {tab === "Transcript" && <p className="t-secondary">The transcript appears here after the meeting if recording is on.</p>}
          </div>
        </div>
        <aside className="brief-rail" style={{ paddingTop: 32 }}>
          <section>
            <div className="section-header">
              <h2>Attendees</h2>
              <span className="count">{meeting.people.length}</span>
            </div>
            {meeting.people.map((p) => (
              <div key={p} className="task-row">
                <Avatar name={p} size={20} />
                <span className="label">{p}</span>
              </div>
            ))}
          </section>
          <section className="section" style={{ paddingTop: 20 }}>
            <div className="section-header">
              <h2>Related</h2>
            </div>
            <div className="task-row">
              <CompanyLogo name={meeting.account} colour={meeting.logo} />
              <span className="label">{meeting.account}</span>
              <span className="due">Account</span>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

function Block({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="section" style={{ gap: 8 }}>
      <div className="section-header">
        <h2>{title}</h2>
        {action && <span style={{ marginLeft: "auto" }}>{action}</span>}
      </div>
      <div style={{ lineHeight: 1.6 }}>{children}</div>
    </section>
  );
}
