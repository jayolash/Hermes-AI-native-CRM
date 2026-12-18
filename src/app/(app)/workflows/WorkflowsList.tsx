"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  ArrowRight02Icon,
  Calendar04Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  DollarCircleIcon,
  Mail01Icon,
  PlusSignIcon,
  SentIcon,
  SlackIcon,
  SparklesIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui";
import { usePopover } from "@/components/Overlay";
import { workflows, type Chip, type Workflow } from "@/lib/data/workflows";

const CHIP_ICON: Record<Chip["icon"], IconSvgElement | string> = {
  won: CheckmarkCircle02Icon,
  task: CheckmarkCircle02Icon,
  slack: SlackIcon,
  mail: Mail01Icon,
  calendar: Calendar04Icon,
  clock: Clock01Icon,
  dollar: DollarCircleIcon,
  approval: UserGroupIcon,
  send: SentIcon,
  hermes: SparklesIcon,
  deal: "accounts",
};

const listed = workflows.filter((w) => !w.template);

export function WorkflowsList() {
  const router = useRouter();
  const pop = usePopover();
  const [status, setStatus] = useState<Record<string, Workflow["status"]>>(() => Object.fromEntries(listed.map((w) => [w.id, w.status])));

  const meta = (w: Workflow) => {
    const s = status[w.id];
    if (s === "Draft") return "Draft · not published";
    if (s === "Paused") return "Paused";
    return `Ran ${w.runs} ${w.runs === 1 ? "time" : "times"} this month`;
  };

  return (
    <div className="page-scroll">
      <div className="wfl-head">
        <div className="text">
          <h1>Workflows</h1>
          <p>Fixed sequences that run the same way every time. Hermes handles the judgment steps.</p>
        </div>
        <div className="pop-anchor" {...pop.anchor}>
          <button className="btn btn-secondary" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
            Templates
          </button>
          {pop.open && (
            <div className="menu" role="menu" style={{ top: 34, right: 0, width: 220 }}>
              {listed.map((w) => (
                <Link key={w.id} href={`/workflows/${w.id}`} className="menu-item" role="menuitem" onClick={() => pop.setOpen(false)}>
                  {w.name}
                </Link>
              ))}
            </div>
          )}
        </div>
        <Link className="btn btn-primary" href="/workflows/new">
          <Icon icon={PlusSignIcon} color="var(--crm-icon-on-inverse)" /> New workflow
        </Link>
      </div>
      <div className="wfl-list">
        {listed.map((w) => {
          const on = status[w.id] === "Live";
          return (
            <div key={w.id} className="wfl-card" onClick={() => router.push(`/workflows/${w.id}`)}>
              <div className="wfl-name">
                <Link href={`/workflows/${w.id}`} className="title" onClick={(e) => e.stopPropagation()}>
                  {w.name}
                </Link>
                <span className="sub">{w.trigger}</span>
              </div>
              <div className="wfl-chips">
                {w.chips.map((c, i) => (
                  <span key={c.label} className="wfl-step">
                    {i > 0 && <Icon icon={ArrowRight02Icon} size={10} color="var(--crm-icon-muted)" />}
                    <span className="wfl-chip">
                      <span style={c.icon === "slack" ? { display: "flex", transform: "scaleY(-1)" } : { display: "flex" }}>
                        <Icon icon={CHIP_ICON[c.icon]} />
                      </span>
                      {c.label}
                    </span>
                  </span>
                ))}
              </div>
              <span className="wfl-meta">{meta(w)}</span>
              <button
                className="toggle"
                role="switch"
                aria-checked={on}
                aria-label={`${w.name} ${on ? "on" : "off"}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setStatus((s) => ({ ...s, [w.id]: on ? "Paused" : "Live" }));
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
