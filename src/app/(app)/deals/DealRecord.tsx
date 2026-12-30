"use client";

/*
 * C06 deal record. Opens over the right of the board when a card is clicked.
 * - Arrows step through the deals in board order; ↗ opens the account.
 * - The stage track is clickable: click a stage to move the deal there.
 * - Hermes's note offers the next move (e.g. "Move to Negotiation") and a draft.
 * - Tasks tick off in place.
 */
import Link from "next/link";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  Calendar03Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  Delete02Icon,
  DollarCircleIcon,
  Mail01Icon,
  MoreHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { Avatar, CompanyLogo, HermesLogo, Icon, PersonPill } from "@/components/ui";
import { usePopover } from "@/components/Overlay";
import { initialAccounts } from "@/lib/data/accounts";
import { detailFor, fullMoney, type Deal, type DealAction, type DealTask } from "@/lib/data/deals";

const ACTION_ICON = { dollar: DollarCircleIcon, mail: Mail01Icon, calendar: Calendar03Icon };

export function DealRecord({
  deal: d,
  stages,
  tasks,
  index,
  count,
  onPrev,
  onNext,
  onClose,
  onMove,
  onDraft,
  onToggleTask,
  onCopyLink,
  onDelete,
}: {
  deal: Deal;
  stages: string[];
  tasks: DealTask[];
  index: number;
  count: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onMove: (to: string) => void;
  onDraft: (a: DealAction) => void;
  onToggleTask: (id: string) => void;
  onCopyLink: () => void;
  onDelete: () => void;
}) {
  const info = detailFor(d);
  const at = stages.indexOf(d.stage);
  const accountId = initialAccounts.find((a) => a.name === d.account)?.id;
  // Hide a "Move to X" once the deal is already there.
  const actions = info.actions.filter((a) => !(a.kind === "move" && a.to === d.stage));
  const rows: [string, React.ReactNode][] = [
    ["Value", `${fullMoney(d.value)} · ${info.term}`],
    ["Expected close", info.closeLong],
    ["Owner", <PersonPill key="o" name={d.owner} />],
    ["Main contact", <PersonPill key="c" name={info.contact} />],
    ["Source", info.source],
    ["Probability", `${d.stage === "Won" ? 100 : info.probability}% · set by Hermes`],
  ];

  return (
    <aside className="review-panel deal-record" aria-label={`Deal: ${d.title}`}>
      <div className="panel-topbar">
        <button className="icon-btn" aria-label="Previous deal" disabled={index <= 0} onClick={onPrev}>
          <Icon icon={ArrowUp01Icon} />
        </button>
        <button className="icon-btn" aria-label="Next deal" disabled={index >= count - 1} onClick={onNext}>
          <Icon icon={ArrowDown01Icon} />
        </button>
        <span className="record-kind">Deal</span>
        <span style={{ flex: 1 }} />
        {accountId ? (
          <Link className="icon-btn" aria-label={`Open ${d.account}`} title={`Open ${d.account}`} href={`/accounts/${accountId}`}>
            <Icon icon={ArrowUpRight01Icon} />
          </Link>
        ) : (
          <button className="icon-btn" aria-label="Copy link" onClick={onCopyLink}>
            <Icon icon={ArrowUpRight01Icon} />
          </button>
        )}
        <RecordMore stages={stages} current={d.stage} onMove={onMove} onCopyLink={onCopyLink} onDelete={onDelete} />
        <button className="icon-btn" aria-label="Close" onClick={onClose}>
          <Icon icon={Cancel01Icon} />
        </button>
      </div>

      <div className="record-body">
        <div className="record-head">
          <span className="record-account">
            <CompanyLogo name={d.account} colour={d.logo} />
            {d.account}
          </span>
          <h2>{d.title}</h2>
        </div>

        <div className="stage-track" role="group" aria-label="Stage">
          {stages.map((s, i) => (
            <button key={s} className={`seg ${i <= at ? "on" : ""} ${i === at ? "current" : ""}`} aria-pressed={i === at} title={i === at ? s : `Move to ${s}`} onClick={() => onMove(s)}>
              <i />
              <span>{s}</span>
            </button>
          ))}
        </div>

        <section className="record-section">
          <div className="record-insight">
            <HermesLogo />
            <p>{info.insight}</p>
          </div>
          {actions.length > 0 && (
            <div className="record-actions">
              {actions.map((a, i) =>
                a.kind === "move" && a.to ? (
                  <button key={a.label} className={`btn ${i === 0 ? "btn-primary" : "btn-secondary"}`} onClick={() => onMove(a.to!)}>
                    {a.label}
                  </button>
                ) : (
                  <button key={a.label} className={`btn ${i === 0 ? "btn-primary" : "btn-secondary"}`} onClick={() => onDraft(a)}>
                    {a.icon && <Icon icon={ACTION_ICON[a.icon]} color={i === 0 ? "var(--crm-icon-on-inverse)" : undefined} />}
                    {a.label}
                  </button>
                ),
              )}
            </div>
          )}
        </section>

        <div className="record-divider" />

        <section className="record-section props">
          {rows.map(([k, v]) => (
            <div key={k} className="record-prop">
              <span className="k">{k}</span>
              <span className="v">{v}</span>
            </div>
          ))}
        </section>

        <div className="record-divider" />

        <section className="record-section">
          <h3>Tasks</h3>
          <div>
            {tasks.length === 0 && <p className="t-secondary">No tasks yet.</p>}
            {tasks.map((t) => (
              <div key={t.id} className={`task-row ${t.done ? "done" : ""}`}>
                <button className="task-check" aria-label={t.done ? `Mark ${t.label} not done` : `Mark ${t.label} done`} onClick={() => onToggleTask(t.id)}>
                  {t.done && <Icon icon={CheckmarkCircle02Icon} color="var(--crm-text-secondary)" />}
                </button>
                <span className="label truncate">{t.label}</span>
                <span className="due">{t.due}</span>
                <Avatar name={d.owner} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}

function RecordMore({ stages, current, onMove, onCopyLink, onDelete }: { stages: string[]; current: string; onMove: (s: string) => void; onCopyLink: () => void; onDelete: () => void }) {
  const pop = usePopover();
  const run = (f: () => void) => () => {
    f();
    pop.setOpen(false);
  };
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="icon-btn" aria-label="More" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={MoreHorizontalIcon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 34, right: 0, width: 200 }}>
          <button className="menu-item" role="menuitem" onClick={run(onCopyLink)}>
            <Icon icon={Copy01Icon} /> Copy link
          </button>
          <div className="menu-label">Move to</div>
          {stages
            .filter((s) => s !== current)
            .map((s) => (
              <button key={s} className="menu-item" role="menuitem" onClick={run(() => onMove(s))}>
                {s}
              </button>
            ))}
          <div className="menu-divider" />
          <button className="menu-item danger" role="menuitem" onClick={run(onDelete)}>
            <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete deal
          </button>
        </div>
      )}
    </span>
  );
}
