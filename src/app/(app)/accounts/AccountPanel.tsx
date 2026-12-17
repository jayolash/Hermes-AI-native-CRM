"use client";

/*
 * Account side panel (Figma 04 v2 Overview, 05 v2 Activity, 04 v2 More
 * menu). Opens when you click a row; arrows step through the list.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive01Icon,
  ArrowDown01Icon,
  ArrowExpand01Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  Delete02Icon,
  GitMergeIcon,
  Link01Icon,
  Mail01Icon,
  MoreHorizontalIcon,
  Note01Icon,
  Notification01Icon,
} from "@hugeicons/core-free-icons";
import { CompanyLogo, HermesLogo, Icon } from "@/components/ui";
import { usePopover } from "@/components/Overlay";
import type { Account } from "@/lib/data/accounts";
import { accountDetails, type AccountDetails } from "@/lib/data/account-details";
import { useAccounts } from "@/lib/store/accounts";
import {
  AccountChips,
  ActivityFeed,
  ClientPlan,
  DealList,
  DetailList,
  detailRows,
  FilesList,
  PeopleList,
  SectionHeader,
  SourceIcons,
  TaskList,
} from "./AccountParts";

export type PanelActions = {
  onClose: () => void;
  onStep: (dir: -1 | 1) => void;
  onAskHermes: (a: Account) => void;
  onDelete: (a: Account) => void;
  onArchive: (a: Account) => void;
  onMerge: (a: Account) => void;
  onToast: (msg: string) => void;
};

/** Per-account edits made in the panel (tasks ticked, people added...). */
export function useDetails(a: Account) {
  const [overrides, setOverrides] = useState<Record<string, AccountDetails>>({});
  const d = overrides[a.id] ?? accountDetails(a);
  const set = (patch: Partial<AccountDetails>) => setOverrides((o) => ({ ...o, [a.id]: { ...d, ...patch } }));
  return { d, set };
}

export function AccountPanel({ a, index, total, ...act }: { a: Account; index: number; total: number } & PanelActions) {
  const router = useRouter();
  const { update, following, toggleFollow } = useAccounts();
  const { d, set } = useDetails(a);
  const [tab, setTab] = useState<"Overview" | "Activity" | "Files">("Overview");
  const [allDetails, setAllDetails] = useState(false);
  const [adding, setAdding] = useState<"person" | "deal" | "note" | null>(null);
  const [draft, setDraft] = useState("");
  const more = usePopover();
  const url = typeof window === "undefined" ? `/accounts/${a.id}` : `${window.location.origin}/accounts/${a.id}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      act.onToast("Link copied");
    } catch {
      act.onToast(url);
    }
  };

  const commit = () => {
    const v = draft.trim();
    if (!v) return setAdding(null);
    if (adding === "person") set({ people: [...d.people, { name: v, title: "New contact" }] });
    if (adding === "deal") set({ deals: [...d.deals, { title: v, stage: "Lead", hue: "grey", value: "$0", close: "No close date" }] });
    if (adding === "note") {
      const [first, ...rest] = d.activity;
      const today = first?.day === "Today" ? first : { day: "Today", items: [] };
      set({ activity: [{ ...today, items: [{ kind: "note", who: "You", text: `added a note: “${v}”`, when: "Now" }, ...today.items] }, ...(first?.day === "Today" ? rest : d.activity)] });
      setTab("Activity");
    }
    setDraft("");
    setAdding(null);
  };

  return (
    <aside className="account-panel" aria-label={`${a.name} account`}>
      <div className="panel-topbar">
        <button className="icon-btn" aria-label="Previous account" disabled={index <= 0} onClick={() => act.onStep(-1)}>
          <Icon icon={ArrowUp01Icon} />
        </button>
        <button className="icon-btn" aria-label="Next account" disabled={index >= total - 1} onClick={() => act.onStep(1)}>
          <Icon icon={ArrowDown01Icon} />
        </button>
        <span className="t-caption-medium t-secondary">
          {index + 1} of {total}
        </span>
        <span style={{ flex: 1 }} />
        <a className="icon-btn" aria-label={`Email ${a.contact}`} title={`Email ${a.contact}`} href={`mailto:${a.contact.split(" ")[0].toLowerCase()}@${a.domain}`}>
          <Icon icon={Mail01Icon} />
        </a>
        <button className="icon-btn" aria-label="Add a note" title="Add a note" onClick={() => setAdding("note")}>
          <Icon icon={Note01Icon} />
        </button>
        <button className="icon-btn" aria-label={`Ask Hermes about ${a.name}`} title={`Ask Hermes about ${a.name}`} onClick={() => act.onAskHermes(a)}>
          <HermesLogo size={14} />
        </button>
        <button className="icon-btn" aria-label="Open as full page" title="Open as full page" onClick={() => router.push(`/accounts/${a.id}`)}>
          <Icon icon={ArrowExpand01Icon} />
        </button>
        <span className="pop-anchor" {...more.anchor}>
          <button className={`icon-btn ${more.open ? "is-on" : ""}`} aria-label="More actions" aria-expanded={more.open} onClick={() => more.setOpen(!more.open)}>
            <Icon icon={MoreHorizontalIcon} />
          </button>
          {more.open && (
            <div className="menu" role="menu" style={{ top: 34, right: 0, width: 220 }}>
              <button className="menu-item" role="menuitem" onClick={() => (copyLink(), more.setOpen(false))}>
                <Icon icon={Link01Icon} /> <span style={{ flex: 1 }}>Copy link</span> <span className="kbd">⌘L</span>
              </button>
              <button className="menu-item" role="menuitem" onClick={() => router.push(`/accounts/${a.id}`)}>
                <Icon icon={ArrowExpand01Icon} /> <span style={{ flex: 1 }}>Open as full page</span> <span className="kbd">⌘↵</span>
              </button>
              <button
                className="menu-item"
                role="menuitem"
                onClick={() => {
                  toggleFollow(a.id);
                  act.onToast(following.has(a.id) ? `Stopped following ${a.name}` : `Following ${a.name}. You'll get its updates in Notifications.`);
                  more.setOpen(false);
                }}
              >
                <Icon icon={Notification01Icon} /> {following.has(a.id) ? "Unfollow account" : "Follow account"}
              </button>
              <div className="menu-divider" />
              <button className="menu-item" role="menuitem" onClick={() => (act.onMerge(a), more.setOpen(false))}>
                <Icon icon={GitMergeIcon} /> Merge duplicate
              </button>
              <button className="menu-item" role="menuitem" onClick={() => (act.onArchive(a), more.setOpen(false))}>
                <Icon icon={Archive01Icon} /> Archive
              </button>
              <div className="menu-divider" />
              <button className="menu-item danger" role="menuitem" onClick={() => (act.onDelete(a), more.setOpen(false))}>
                <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete account
              </button>
            </div>
          )}
        </span>
        <button className="icon-btn" aria-label="Close panel" onClick={act.onClose}>
          <Icon icon={Cancel01Icon} />
        </button>
      </div>

      <div className="account-head">
        <div className="title-row">
          <span className="logo-tile">
            <CompanyLogo name={a.name} src={a.logo} colour={a.tile} size={15} />
          </span>
          <h2>{a.name}</h2>
          <span className="t-secondary">{a.domain}</span>
          <span style={{ width: 10 }} />
          <SourceIcons />
        </div>
        <AccountChips a={a} />
        <div className="segmented full" role="tablist" aria-label="Account sections">
          {(["Overview", "Activity", "Files"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-body">
        {adding === "note" && (
          <div className="section-block">
            <SectionHeader title="New note" />
            <textarea
              autoFocus
              className="textarea"
              rows={3}
              placeholder={`What happened with ${a.name}?`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && commit()}
            />
            <div className="row-end">
              <button className="btn btn-secondary" onClick={() => (setAdding(null), setDraft(""))}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={commit}>
                Save note
              </button>
            </div>
          </div>
        )}

        {tab === "Overview" && (
          <>
            <div className="section-block plan-block">
              <ClientPlan plan={d.plan} />
              <div className="inner">
                <TaskList tasks={d.tasks} onToggle={(id) => set({ tasks: d.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })} />
              </div>
            </div>

            <div className="section-block">
              <SectionHeader title="Details" />
              <DetailList rows={detailRows(a, d, allDetails, (o) => update(a.id, { owner: o }))} />
              <button className="see-all" onClick={() => setAllDetails(!allDetails)}>
                {allDetails ? "Show less" : "See all 12"}
              </button>
            </div>

            <div className="section-block">
              <SectionHeader title="People" count={d.people.length} onAdd={() => setAdding("person")} addLabel="Add a person" />
              <PeopleList people={d.people} onRemove={(n) => set({ people: d.people.filter((p) => p.name !== n) })} />
              {adding === "person" && <InlineAdd placeholder="Full name" draft={draft} setDraft={setDraft} onCommit={commit} onCancel={() => setAdding(null)} />}
            </div>

            <div className="section-block">
              <SectionHeader title="Deals" count={d.deals.length} onAdd={() => setAdding("deal")} addLabel="Add a deal" />
              <DealList deals={d.deals} />
              {adding === "deal" && <InlineAdd placeholder="Deal name" draft={draft} setDraft={setDraft} onCommit={commit} onCancel={() => setAdding(null)} />}
            </div>
          </>
        )}

        {tab === "Activity" && <ActivityFeed groups={d.activity} />}

        {tab === "Files" && (
          <FilesList
            files={d.files}
            onUpload={(name) => {
              set({ files: [{ name, kind: "doc", size: "Just now", when: "Now", from: "You" }, ...d.files] });
              act.onToast(`${name} added to ${a.name}`);
            }}
          />
        )}
      </div>
    </aside>
  );
}

export function InlineAdd({
  placeholder,
  draft,
  setDraft,
  onCommit,
  onCancel,
}: {
  placeholder: string;
  draft: string;
  setDraft: (v: string) => void;
  onCommit: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="inline-add">
      <input
        autoFocus
        className="input"
        placeholder={placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onCommit();
          if (e.key === "Escape") onCancel();
        }}
      />
      <button className="btn btn-primary" onClick={onCommit}>
        Add
      </button>
    </div>
  );
}
