"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail01Icon } from "@hugeicons/core-free-icons";
import { useAccounts } from "@/lib/store/accounts";
import type { Account } from "@/lib/data/accounts";
import { AskHermesButton, CompanyLogo, EmptyState, Icon } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { useDetails, InlineAdd } from "../AccountPanel";
import { AskHermesPanel } from "../AskHermesPanel";
import {
  AccountChips,
  ActivityFeed,
  ActivityLine,
  ClientPlan,
  DealList,
  DetailList,
  FilesList,
  PeopleList,
  SectionHeader,
  SourceIcons,
  TaskList,
  detailRows,
  RAIL_DETAILS,
} from "../AccountParts";

const TABS = ["Overview", "Activity", "Contacts", "Deals", "Notes", "Files"] as const;
type Tab = (typeof TABS)[number];

export function AccountPage({ id }: { id: string }) {
  const { accounts, update } = useAccounts();
  const a = accounts.find((x) => x.id === id);
  if (!a)
    return (
      <>
        <div className="header-bar">
          <nav className="breadcrumb">
            <Link href="/accounts">Accounts</Link>
          </nav>
        </div>
        <EmptyState
          illustration="accounts"
          title="This account isn’t here"
          description="It may have been deleted or merged into another account."
          actions={
            <Link className="btn btn-primary" href="/accounts">
              Back to Accounts
            </Link>
          }
        />
      </>
    );
  return <AccountBody key={a.id} a={a} onOwner={(o) => update(a.id, { owner: o })} />;
}

function AccountBody({ a, onOwner }: { a: Account; onOwner: (o: string) => void }) {
  const { d, set } = useDetails(a);
  const [tab, setTab] = useState<Tab>("Overview");
  const [hermes, setHermes] = useState(false);
  const [allDetails, setAllDetails] = useState(false);
  const [adding, setAdding] = useState<"person" | "deal" | "note" | null>(null);
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const s = d.stats;
  const allActivity = d.activity.flatMap((g) => g.items);
  const notes = allActivity.filter((i) => i.kind === "note");

  const commit = () => {
    const v = draft.trim();
    if (v && adding === "person") set({ people: [...d.people, { name: v, title: "New contact" }] });
    if (v && adding === "deal") set({ deals: [...d.deals, { title: v, stage: "Lead", hue: "grey", value: "$0", close: "No close date" }] });
    if (v && adding === "note") {
      const [first, ...rest] = d.activity;
      const today = first?.day === "Today" ? first : { day: "Today", items: [] };
      set({ activity: [{ ...today, items: [{ kind: "note", who: "You", text: `added a note: “${v}”`, when: "Now" }, ...today.items] }, ...(first?.day === "Today" ? rest : d.activity)] });
    }
    setDraft("");
    setAdding(null);
  };

  return (
    <div className="split">
      <div className="split-main">
        <div className="header-bar">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/accounts">Accounts</Link>
            <span aria-hidden>/</span>
            <span className="breadcrumb-current">{a.name}</span>
          </nav>
          {!hermes && <AskHermesButton onClick={() => setHermes(true)} />}
        </div>

        <div className="account-page">
          <main className="account-main">
            <div className="title-row big">
              <span className="logo-tile big">
                <CompanyLogo name={a.name} src={a.logo} colour={a.tile} size={18} />
              </span>
              <h1>{a.name}</h1>
              <span className="t-secondary">{a.domain}</span>
              <span style={{ flex: 1 }} />
              <SourceIcons />
              <a className="btn btn-secondary" href={`mailto:${a.contact.split(" ")[0].toLowerCase()}@${a.domain}`}>
                <Icon icon={Mail01Icon} /> Email
              </a>
            </div>
            <AccountChips a={a} withOwnerName />

            <div className="stat-row">
              <Stat label="Open pipeline" value={s.pipeline} sub={s.pipelineSub} />
              <Stat label="Won to date" value={s.won} sub={s.wonSub} />
              <Stat label="Last contact" value={s.lastContact} sub={s.lastContactSub} />
              <Stat label="Next meeting" value={s.next} sub={s.nextSub} />
            </div>

            <div className="segmented full" role="tablist" aria-label="Account sections">
              {TABS.map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
                  {t}
                </button>
              ))}
            </div>

            {tab === "Overview" && (
              <>
                <section className="page-section">
                  <ClientPlan plan={d.plan} />
                  <TaskList flat tasks={d.tasks} onToggle={(tid) => set({ tasks: d.tasks.map((t) => (t.id === tid ? { ...t, done: !t.done } : t)) })} />
                </section>
                <section className="page-section">
                  <SectionHeader title="Deals" count={d.deals.length} onAdd={() => setAdding("deal")} addLabel="Add a deal" />
                  <DealList page deals={d.deals} />
                  {adding === "deal" && <InlineAdd placeholder="Deal name" draft={draft} setDraft={setDraft} onCommit={commit} onCancel={() => setAdding(null)} />}
                </section>
                <section className="page-section">
                  <div className="section-head">
                    <span className="t-label">Recent activity</span>
                    <span className="count">{allActivity.length}</span>
                    <span style={{ flex: 1 }} />
                    <button className="see-all" onClick={() => setTab("Activity")}>
                      See all
                    </button>
                  </div>
                  {allActivity.slice(0, 4).map((item, i) => (
                    <ActivityLine key={i} item={item} inline />
                  ))}
                </section>
              </>
            )}
            {tab === "Activity" && <ActivityFeed groups={d.activity} />}
            {tab === "Contacts" && (
              <section className="page-section">
                <SectionHeader title="Contacts" count={d.people.length} onAdd={() => setAdding("person")} addLabel="Add a contact" />
                <PeopleList people={d.people} onRemove={(n) => set({ people: d.people.filter((p) => p.name !== n) })} />
                {adding === "person" && <InlineAdd placeholder="Full name" draft={draft} setDraft={setDraft} onCommit={commit} onCancel={() => setAdding(null)} />}
              </section>
            )}
            {tab === "Deals" && (
              <section className="page-section">
                <SectionHeader title="Deals" count={d.deals.length} onAdd={() => setAdding("deal")} addLabel="Add a deal" />
                <DealList page deals={d.deals} />
                {adding === "deal" && <InlineAdd placeholder="Deal name" draft={draft} setDraft={setDraft} onCommit={commit} onCancel={() => setAdding(null)} />}
              </section>
            )}
            {tab === "Notes" && (
              <section className="page-section">
                <SectionHeader title="Notes" count={notes.length} />
                <textarea
                  className="textarea"
                  rows={3}
                  placeholder={`What happened with ${a.name}? Press ⌘↵ to save`}
                  value={adding === "note" ? draft : ""}
                  onFocus={() => setAdding("note")}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && commit()}
                />
                {adding === "note" && draft.trim() && (
                  <div className="row-end">
                    <button className="btn btn-primary" onClick={commit}>
                      Save note
                    </button>
                  </div>
                )}
                {notes.length === 0 && <p className="t-secondary">No notes yet.</p>}
                {notes.map((item, i) => (
                  <ActivityLine key={i} item={item} />
                ))}
              </section>
            )}
            {tab === "Files" && (
              <FilesList
                files={d.files}
                onUpload={(name) => {
                  set({ files: [{ name, kind: "doc", size: "Just now", when: "Now", from: "You" }, ...d.files] });
                  setToast(`${name} added to ${a.name}`);
                }}
              />
            )}
          </main>

          <aside className="account-rail">
            <section className="page-section">
              <SectionHeader title="Details" onAdd={() => setAllDetails(!allDetails)} addLabel={allDetails ? "Show fewer details" : "Show all details"} />
              <DetailList
                rows={(() => {
                  const rows = detailRows(a, d, true, onOwner);
                  if (allDetails) return rows;
                  return RAIL_DETAILS.map((l) => rows.find((r) => r.label === l)!).filter(Boolean);
                })()}
              />
            </section>
            <section className="page-section">
              <SectionHeader title="People" count={d.people.length} onAdd={() => (setTab("Contacts"), setAdding("person"))} addLabel="Add a person" />
              <PeopleList compact people={d.people} />
            </section>
          </aside>
        </div>
      </div>

      {hermes && <AskHermesPanel accounts={[a]} scope={a.name} focus={a} onClose={() => setHermes(false)} onShowInTable={() => setHermes(false)} onToast={setToast} />}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="stat">
      <span className="t-secondary label">{label}</span>
      <span className="value">{value}</span>
      <span className="sub">{sub}</span>
    </div>
  );
}
