import type { Metadata } from "next";
import Link from "next/link";
import { Add01Icon, ArrowRight02Icon, Clock04Icon } from "@hugeicons/core-free-icons";
import { AskHermesButton, Breadcrumb, Icon, Tag } from "@/components/ui";
import { workflows } from "@/lib/data/workflows";

export const metadata: Metadata = { title: "Workflows · Hermes" };

// B05: each workflow reads as one sentence: trigger chip, then step chips.
export default function WorkflowsPage() {
  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Workflows" />
        <AskHermesButton />
      </div>
      <div className="header-bar">
        <span className="t-secondary">Automations Hermes runs for you. Anything that leaves the building waits for approval.</span>
        <Link className="btn btn-primary" href="/workflows/new">
          <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New workflow
        </Link>
      </div>
      <div className="page-scroll">
        {workflows.filter((w) => !w.template).map((w) => (
          <Link key={w.id} href={`/workflows/${w.id}`} className="list-row" style={{ alignItems: "flex-start" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 500, color: "var(--crm-text-heading)" }}>{w.name}</span>
                <Tag hue={w.status === "Live" ? "green" : "grey"}>{w.status}</Tag>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <Tag hue="blue">
                  <Icon icon={Clock04Icon} size={12} color="var(--crm-tag-blue-fg)" /> {w.trigger}
                </Tag>
                {w.steps.map((s) => (
                  <span key={s} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Icon icon={ArrowRight02Icon} size={12} color="var(--crm-icon-muted)" />
                    <span className="chip" style={{ height: 22 }}>
                      {s}
                    </span>
                  </span>
                ))}
              </div>
            </div>
            <span className="t-caption t-tertiary">{w.runs} runs this week</span>
          </Link>
        ))}
      </div>
    </>
  );
}
