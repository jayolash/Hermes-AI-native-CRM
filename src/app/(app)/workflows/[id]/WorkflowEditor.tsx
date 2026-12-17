"use client";

/*
 * Workflow editor (B06 builder, B07 fix a missing field).
 * The canvas shows blocks joined by connectors; clicking a block opens the
 * 380px inspector. A block with an empty required field shows a red
 * "Missing field input" tag until the field is filled in.
 */
import { useCallback, useState } from "react";
import Link from "next/link";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  AlertCircleIcon,
  ArrowLeft01Icon,
  Copy01Icon,
  Delete02Icon,
  Clock04Icon,
  FlashIcon,
  GitBranchIcon,
  Link01Icon,
  Mail01Icon,
  MinusSignIcon,
  MoreVerticalIcon,
  PlayIcon,
  SentIcon,
  Share08Icon,
  UserCheck01Icon,
} from "@hugeicons/core-free-icons";
import { HermesLogo, Icon, Tag } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { usePopover } from "@/components/Overlay";
import { kindHue, type Block, type BlockKind, type Workflow } from "@/lib/data/workflows";

const kindIcon: Record<BlockKind, IconSvgElement> = {
  Trigger: FlashIcon,
  "Hermes step": FlashIcon,
  Condition: GitBranchIcon,
  Approval: UserCheck01Icon,
  Action: SentIcon,
};
const NEW_BLOCK: Record<BlockKind, Omit<Block, "id">> = {
  Trigger: { kind: "Trigger", title: "Choose a trigger", desc: "When should Hermes start this workflow?", missingField: "Trigger" },
  "Hermes step": { kind: "Hermes step", title: "Hermes step", desc: "Tell Hermes what to do in this step." },
  Condition: { kind: "Condition", title: "If…", desc: "Continue only when this is true.", value: "Deal value is over $20,000" },
  Approval: { kind: "Approval", title: "Ask the account owner", desc: "Waits in the Daily Brief until someone approves.", needsApproval: true },
  Action: { kind: "Action", title: "Send an email", desc: "Sends from the owner’s Gmail.", value: "To: Account › Primary contact" },
};
const TRIGGERS = ["Every Monday at 8:00", "A deal changes stage", "A new account is created", "Retainer hours pass 90%", "An email arrives from a client"];

const titleIcon: Record<BlockKind, IconSvgElement> = {
  Trigger: Clock04Icon,
  "Hermes step": FlashIcon,
  Condition: GitBranchIcon,
  Approval: UserCheck01Icon,
  Action: Mail01Icon,
};

export function WorkflowEditor({ workflow }: { workflow: Workflow }) {
  const [blocks, setBlocks] = useState<Block[]>(workflow.blocks);
  const [selectedId, setSelectedId] = useState<string>(blocks.find((b) => b.kind === "Hermes step")?.id ?? blocks[0].id);
  const [tab, setTab] = useState<"editor" | "runs">("editor");
  const [zoom, setZoom] = useState(100);
  const [saved, setSaved] = useState(workflow.template ? "Not saved yet" : "Saved 2 min ago");
  const [status, setStatus] = useState(workflow.status);
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const addPop = usePopover();
  const selected = blocks.find((b) => b.id === selectedId) ?? blocks[0];
  const problems = blocks.filter((b) => b.missingField).length;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast("Link to this workflow copied");
    } catch {
      setToast(window.location.href);
    }
  };
  const test = () => {
    const bad = blocks.find((b) => b.missingField);
    setToast(bad ? `Test stopped at “${bad.title}”: ${bad.missingField} is missing` : `Test run passed: ${blocks.length} steps, nothing was sent`);
  };
  // Next free id, e.g. "blk7" (pure, so it is safe to compute in a handler).
  const nextId = () => `blk${blocks.reduce((n, b) => Math.max(n, Number(b.id.match(/\d+$/)?.[0] ?? 0)), 0) + 1}`;
  const addBlock = (kind: BlockKind) => {
    const id = nextId();
    setBlocks((bs) => [...bs, { id, ...NEW_BLOCK[kind] }]);
    setSelectedId(id);
    setSaved("Unsaved changes");
    addPop.setOpen(false);
  };
  const duplicate = (b: Block) => {
    const id = nextId();
    setBlocks((bs) => bs.flatMap((x) => (x.id === b.id ? [x, { ...b, id, title: `${b.title} (copy)` }] : [x])));
    setSelectedId(id);
    setSaved("Unsaved changes");
  };
  const remove = (b: Block) => {
    if (blocks.length === 1) return setToast("A workflow needs at least one block");
    const rest = blocks.filter((x) => x.id !== b.id);
    setBlocks(rest);
    if (selectedId === b.id) setSelectedId(rest[0].id);
    setSaved("Unsaved changes");
  };

  const update = (patch: Partial<Block>) => {
    setBlocks((bs) => bs.map((b) => (b.id === selectedId ? { ...b, ...patch } : b)));
    setSaved("Unsaved changes");
  };

  return (
    <>
      <div className="header-bar">
        <div className="header-group" style={{ gap: 10 }}>
          <Link href="/workflows" className="btn btn-secondary" aria-label="Back to workflows" style={{ padding: "0 7px" }}>
            <Icon icon={ArrowLeft01Icon} />
          </Link>
          <span className="t-secondary">Workflows</span>
          <span className="t-secondary">/</span>
          <span className="chip" style={{ height: 28, fontSize: 14, borderRadius: 6 }}>
            {workflow.name}
          </span>
          <Tag hue={status === "Live" ? "green" : "grey"}>{status}</Tag>
        </div>
        <div className="header-group tight">
          <button className="btn btn-secondary" onClick={share}>
            <Icon icon={Share08Icon} /> Share
          </button>
          <Link className="btn btn-secondary" href="/hermes">
            Ask Hermes
          </Link>
        </div>
      </div>
      <div className="header-bar">
        <div className="segmented" role="tablist">
          <button role="tab" aria-selected={tab === "editor"} onClick={() => setTab("editor")}>
            Editor
          </button>
          <button role="tab" aria-selected={tab === "runs"} onClick={() => setTab("runs")}>
            Runs <span className="t-tertiary t-caption">{workflow.runs}</span>
          </button>
        </div>
        <div className="header-group tight">
          <span className="t-caption t-secondary">{saved}</span>
          <button className="btn btn-secondary" onClick={test}>
            <Icon icon={PlayIcon} /> Test
          </button>
          <button className="btn btn-secondary" onClick={() => setSaved("Saved just now")}>
            Save
          </button>
          <button
            className="btn btn-primary"
            disabled={problems > 0}
            title={problems ? "Fix the missing fields first" : undefined}
            onClick={() => {
              setStatus("Live");
              setSaved("Saved just now");
              setToast(`${workflow.name} is live. Anything that leaves the building still waits for approval.`);
            }}
          >
            <Icon icon={SentIcon} color="var(--crm-icon-on-inverse)" /> Publish
          </button>
        </div>
      </div>

      {tab === "runs" ? (
        <div className="page-scroll">
          {Array.from({ length: workflow.runs }, (_, i) => (
            <div key={i} className="list-row">
              <Tag hue={i === 0 ? "magenta" : "green"}>{i === 0 ? "Waiting for approval" : "Completed"}</Tag>
              <span style={{ flex: 1 }}>Run #{workflow.runs - i}</span>
              <span className="t-caption t-tertiary">{i === 0 ? "Today, 08:00" : `${i * 2} days ago`}</span>
            </div>
          ))}
          {workflow.runs === 0 && <p className="page-pad t-secondary">No runs yet. Publish the workflow to start it.</p>}
        </div>
      ) : (
        <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
          <div className="wf-canvas">
            <div className="wf-flow" style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}>
              {blocks.map((b, i) => (
                <div key={b.id} style={{ display: "contents" }}>
                  {i > 0 && <div className="wf-connector" aria-hidden />}
                  <BlockCard block={b} selected={b.id === selectedId} onSelect={() => setSelectedId(b.id)} onDuplicate={() => duplicate(b)} onDelete={() => remove(b)} />
                </div>
              ))}
              <div className="wf-connector" aria-hidden />
              <span className="pop-anchor" {...addPop.anchor}>
                <button className="wf-add" aria-expanded={addPop.open} onClick={() => addPop.setOpen(!addPop.open)}>
                  <Icon icon={Add01Icon} color="var(--crm-icon-muted)" /> Add block
                </button>
                {addPop.open && (
                  <div className="menu" role="menu" style={{ top: 36, left: "50%", transform: "translateX(-50%)", width: 200 }}>
                    {(Object.keys(NEW_BLOCK) as BlockKind[]).map((k) => (
                      <button key={k} className="menu-item" role="menuitem" onClick={() => addBlock(k)}>
                        {k === "Hermes step" ? <HermesLogo size={14} /> : <Icon icon={kindIcon[k]} />} {k}
                      </button>
                    ))}
                  </div>
                )}
              </span>
            </div>
            <div className="wf-zoom">
              <button className="icon-btn icon-btn-sm" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(50, z - 10))}>
                <Icon icon={MinusSignIcon} />
              </button>
              <span style={{ width: 36, textAlign: "center" }}>{zoom}%</span>
              <button className="icon-btn icon-btn-sm" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(150, z + 10))}>
                <Icon icon={Add01Icon} />
              </button>
            </div>
          </div>
          <Inspector block={selected} onChange={update} onTest={() => setToast(selected.missingField ? `Fill in ${selected.missingField} first` : `“${selected.title}” ran fine on last week’s data`)} onSave={() => setSaved("Saved just now")} />
        </div>
      )}
      {toast && <Toast message={toast} onClose={closeToast} />}
    </>
  );
}

function BlockCard({ block: b, selected, onSelect, onDuplicate, onDelete }: { block: Block; selected: boolean; onSelect: () => void; onDuplicate: () => void; onDelete: () => void }) {
  const hue = kindHue[b.kind];
  const pop = usePopover();
  return (
    <div
      className={`wf-block ${selected ? "selected" : ""}`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect()}
    >
      <span className={`wf-tab tag-${hue}`}>
        {b.kind === "Hermes step" ? <HermesLogo size={12} /> : <Icon icon={kindIcon[b.kind]} size={12} color={`var(--crm-tag-${hue}-fg)`} />}
        {b.kind}
      </span>
      <div className="wf-card">
        <div className="head">
          {b.kind === "Hermes step" ? <HermesLogo size={14} /> : <Icon icon={titleIcon[b.kind]} />}
          <span style={{ flex: 1 }}>{b.title}</span>
          <span className="pop-anchor" {...pop.anchor} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
            <button className="icon-btn icon-btn-xs" aria-label={`More for ${b.title}`} onClick={() => pop.setOpen(!pop.open)}>
              <Icon icon={MoreVerticalIcon} color="var(--crm-icon-muted)" />
            </button>
            {pop.open && (
              <div className="menu" role="menu" style={{ top: 22, right: 0, width: 170 }}>
                <button className="menu-item" role="menuitem" onClick={() => (pop.setOpen(false), onDuplicate())}>
                  <Icon icon={Copy01Icon} /> Duplicate
                </button>
                <button className="menu-item danger" role="menuitem" onClick={() => (pop.setOpen(false), onDelete())}>
                  <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete block
                </button>
              </div>
            )}
          </span>
        </div>
        {b.desc && <div className="desc">{b.desc}</div>}
        {b.value && <div className="wf-value">{b.value}</div>}
        {b.needsApproval && (
          <span>
            <Tag hue="amber">
              <Icon icon={AlertCircleIcon} size={12} color="var(--crm-tag-amber-fg)" /> Needs approval
            </Tag>
          </span>
        )}
        {b.missingField && (
          <span>
            <Tag hue="rose">
              <Icon icon={AlertCircleIcon} size={12} color="var(--crm-tag-rose-fg)" /> Missing field input
            </Tag>
          </span>
        )}
      </div>
    </div>
  );
}

function Inspector({ block, onChange, onTest, onSave }: { block: Block; onChange: (p: Partial<Block>) => void; onTest: () => void; onSave: () => void }) {
  const hue = kindHue[block.kind];
  const [to, setTo] = useState("");
  const [instructions, setInstructions] = useState(block.desc);

  return (
    <aside className="inspector" aria-label="Block settings" key={block.id}>
      <div className="inspector-body">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className={`icon-tile tag-${hue}`}>
            {block.kind === "Hermes step" ? <HermesLogo size={20} /> : <Icon icon={titleIcon[block.kind]} size={18} color={`var(--crm-tag-${hue}-fg)`} />}
          </span>
          <div>
            <div style={{ fontWeight: 500, color: "var(--crm-text-heading)", fontSize: 15 }}>{block.title}</div>
            <div className="t-caption t-secondary" style={{ lineHeight: 1.5 }}>
              {block.kind}
            </div>
          </div>
        </div>

        {block.kind === "Hermes step" && (
          <>
            <div className="field">
              <span className="label">Skill</span>
              <span className="help">The playbook Hermes follows for this step</span>
              <select className="select" defaultValue="Draft an invoice">
                <option>Draft an invoice</option>
                <option>Research an account</option>
                <option>Weekly client report</option>
              </select>
            </div>
            <div className="field">
              <span className="label">Instructions</span>
              <textarea className="textarea" value={instructions} onChange={(e) => (setInstructions(e.target.value), onChange({ desc: e.target.value }))} />
              <button
                className="insert-ref"
                onClick={() => {
                  const v = `${instructions.trimEnd()} {Account › Rate card}`;
                  setInstructions(v);
                  onChange({ desc: v });
                }}
              >
                <Icon icon={Link01Icon} size={12} color="var(--crm-icon-muted)" /> Insert reference
              </button>
            </div>
            <div className="field">
              <span className="label">Overage rate</span>
              <span className="help">Pulled from the account, so it stays current</span>
              <div className="input" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <Tag hue="blue">Account</Tag> › <Tag hue="blue">Rate card</Tag>
              </div>
            </div>
            <div className="field">
              <span className="label">If Hermes is unsure</span>
              <select className="select" defaultValue="Stop and ask the owner">
                <option>Stop and ask the owner</option>
                <option>Skip this run</option>
              </select>
            </div>
          </>
        )}

        {block.kind === "Action" && block.missingField !== undefined && (
          <div className="field">
            <span className="label">To</span>
            <span className="help">Who receives the invoice</span>
            <input
              className={`input ${block.missingField ? "error" : ""}`}
              placeholder="Pick a contact or insert a reference"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                onChange({ missingField: e.target.value ? "" : "To", value: `To: ${e.target.value || "not set"}` });
              }}
            />
            {block.missingField && <span className="error-msg">Add a recipient before you publish.</span>}
            <button
              className="insert-ref"
              onClick={() => {
                setTo("Account › Billing contact");
                onChange({ missingField: "", value: "To: Account › Billing contact" });
              }}
            >
              <Icon icon={Link01Icon} size={12} color="var(--crm-icon-muted)" /> Insert reference: Account › Billing contact
            </button>
          </div>
        )}

        {block.kind === "Trigger" && (
          <div className="field">
            <span className="label">When</span>
            <span className="help">What starts this workflow</span>
            <select
              className={`select ${block.missingField ? "error" : ""}`}
              value={TRIGGERS.includes(block.title) ? block.title : ""}
              onChange={(e) => onChange({ title: e.target.value, missingField: "", desc: "Hermes starts the workflow when this happens." })}
            >
              <option value="" disabled>
                Choose a trigger
              </option>
              {TRIGGERS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            {block.missingField && <span className="error-msg">Choose a trigger before you publish.</span>}
          </div>
        )}

        {block.kind !== "Hermes step" && block.kind !== "Trigger" && !(block.kind === "Action" && block.missingField !== undefined) && (
          <>
            <div className="field">
              <span className="label">Title</span>
              <input className="input" defaultValue={block.title} onChange={(e) => onChange({ title: e.target.value })} />
            </div>
            {block.value && (
              <div className="field">
                <span className="label">Settings</span>
                <input className="input" defaultValue={block.value} onChange={(e) => onChange({ value: e.target.value })} />
              </div>
            )}
          </>
        )}
      </div>
      <div className="panel-footer" style={{ gap: 10 }}>
        <button className="btn btn-secondary btn-md" style={{ flex: 1 }} onClick={onTest}>
          Test step
        </button>
        <button className="btn btn-primary btn-md" style={{ flex: 1 }} onClick={onSave}>
          Save
        </button>
      </div>
    </aside>
  );
}
