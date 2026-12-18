"use client";

/*
 * Skills (B04) and its empty state (E08).
 * - Click a skill to show it on the right; "Try it" opens Hermes chat with it.
 * - New skill opens a short form; the new skill is selected straight away.
 * - With no skills (or /skills?empty), E08 shows. "Browse starter skills"
 *   adds the starter set.
 */
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Add01Icon, Files01Icon, Layers01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { EmptyState, Icon, Tag } from "@/components/ui";
import { Modal } from "@/components/Overlay";

type Skill = { id: string; name: string; sub: string; usedByLabel: string; owner: string; when: string; steps: string[]; uses: string[]; usedBy: string[] };

const STARTER: Skill[] = [
  {
    id: "proposal",
    name: "Write a proposal",
    sub: "From a discovery call to a priced proposal in our template",
    usedByLabel: "3 agents",
    owner: "Joseph",
    when: "After a discovery call when the client asked for a proposal or pricing.",
    steps: [
      "Read the call notes and the client’s emails",
      "Pick the closest past proposal from Knowledge",
      "Price with the 2026 rate card; round to the nearest $500",
      "Use the “Acme proposal” Google Doc template",
      "Save as a draft and add a task for me to review",
    ],
    uses: ["Rate card 2026.pdf", "Past proposals", "Google Docs"],
    usedBy: ["Hermes chat", "Follow-up drafter", "Meeting prep"],
  },
  {
    id: "invoice",
    name: "Draft an invoice",
    sub: "Uses rate card, SOW and tracked hours",
    usedByLabel: "Invoice assistant",
    owner: "Joseph",
    when: "At the end of the month, or when a project goes over its retainer hours.",
    steps: ["Pull tracked hours from Harvest", "Check them against the SOW and retainer", "Price extra hours with the 2026 rate card", "Draft the invoice in Xero and ask me to approve it"],
    uses: ["Rate card 2026.pdf", "Harvest", "Xero"],
    usedBy: ["Invoice assistant"],
  },
  {
    id: "weekly",
    name: "Weekly client report",
    sub: "Hours, highlights and next week’s plan",
    usedByLabel: "Weekly report",
    owner: "Karri",
    when: "Every Friday afternoon, for each client on a retainer.",
    steps: ["Sum the week’s hours per client", "Pick three highlights from Slack and meeting notes", "List next week’s plan from open tasks", "Draft one email per client in our tone"],
    uses: ["Harvest", "Slack", "Tone of voice guide.pdf"],
    usedBy: ["Weekly report"],
  },
  {
    id: "scope",
    name: "Spot scope creep",
    sub: "Flags requests outside the SOW",
    usedByLabel: "Inbox logger",
    owner: "Joseph",
    when: "When a client email asks for work, before anyone replies.",
    steps: ["Compare the request with the signed SOW", "If it’s outside the SOW, flag it on the account", "Suggest a short reply with a price or a change order"],
    uses: ["Google Drive · Clients", "Rate card 2026.pdf"],
    usedBy: ["Inbox logger", "Hermes chat"],
  },
  {
    id: "followup",
    name: "Write a follow-up",
    sub: "Short, restates dates and amounts",
    usedByLabel: "Follow-up drafter",
    owner: "Joseph",
    when: "After a client meeting, once the notes are in.",
    steps: ["Read the meeting notes", "Restate agreed dates, amounts and owners", "Keep it under 120 words", "Save as a draft for me to send"],
    uses: ["Meeting notes", "Tone of voice guide.pdf"],
    usedBy: ["Follow-up drafter"],
  },
  {
    id: "casestudy",
    name: "Case study outline",
    sub: "Turns a finished project into a case study",
    usedByLabel: "None yet",
    owner: "Nan",
    when: "When a project moves to Won and the client agreed to be featured.",
    steps: ["Gather the brief, final files and results", "Write the challenge, approach and outcome", "Pull one quote from the client’s emails"],
    uses: ["Google Drive · Clients", "Past proposals"],
    usedBy: [],
  },
];

export function Skills() {
  const router = useRouter();
  const startEmpty = useSearchParams().has("empty");
  const [skills, setSkills] = useState<Skill[]>(startEmpty ? [] : STARTER);
  const [selectedId, setSelectedId] = useState(STARTER[0].id);
  const [creating, setCreating] = useState(false);
  const selected = skills.find((s) => s.id === selectedId) ?? skills[0];

  const newSkillModal = creating && (
    <NewSkillModal
      onClose={() => setCreating(false)}
      onCreate={(s) => {
        setSkills([...skills, s]);
        setSelectedId(s.id);
        setCreating(false);
      }}
    />
  );

  if (skills.length === 0)
    return (
      <div className="page-scroll skills-empty">
        <div className="wfl-head">
          <div className="text">
            <h1>Skills</h1>
          </div>
        </div>
        <EmptyState
          illustration="skills"
          title="No skills yet"
          description="A skill teaches Hermes how your agency does one job, like writing a client report or scoping a new project. Hermes and your agents use it whenever that job comes up."
          actions={
            <>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setSkills(STARTER);
                  setSelectedId(STARTER[0].id);
                }}
              >
                Browse starter skills
              </button>
              <button className="btn btn-secondary" onClick={() => setCreating(true)}>
                <Icon icon={Add01Icon} /> New skill
              </button>
            </>
          }
        />
        {newSkillModal}
      </div>
    );

  return (
    <div className="skills">
      <div className="skills-list page-scroll">
        <div className="wfl-head">
          <div className="text">
            <h1>Skills</h1>
            <p>Reusable know-how. Teach Hermes once how your agency does something.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New skill
          </button>
        </div>
        <div className="skills-rows">
          {skills.map((s) => (
            <button key={s.id} className="skill-row" aria-pressed={s.id === selected.id} onClick={() => setSelectedId(s.id)}>
              <span className="skill-icon">
                <Icon icon={Layers01Icon} />
              </span>
              <span className="text">
                <span className="title">{s.name}</span>
                <span className="sub">{s.sub}</span>
              </span>
              <span className="meta">{s.usedByLabel}</span>
              <span className="owner">{s.owner}</span>
            </button>
          ))}
        </div>
      </div>

      <aside className="skill-detail" aria-label={selected.name}>
        <div className="head">
          <h2>{selected.name}</h2>
          <button className="btn btn-secondary" onClick={() => router.push(`/hermes?ask=${encodeURIComponent(selected.name)}`)}>
            <Icon icon={RefreshIcon} /> Try it
          </button>
        </div>
        <h3>When to use</h3>
        <p className="when">{selected.when}</p>
        <h3>Steps</h3>
        <ol className="steps">
          {selected.steps.map((step, i) => (
            <li key={i}>
              <span className="n">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <h3>Uses</h3>
        <div className="chips">
          {selected.uses.map((u) => (
            <span key={u} className="prop-chip">
              <Icon icon={Files01Icon} /> {u}
            </span>
          ))}
        </div>
        <h3>Used by</h3>
        <div className="chips">
          {selected.usedBy.length ? selected.usedBy.map((u) => <Tag key={u} hue="blue">{u}</Tag>) : <span className="t-secondary">Not used yet</span>}
        </div>
      </aside>
      {newSkillModal}
    </div>
  );
}

/** No Figma screen for this form: the smallest version in the modal style. */
function NewSkillModal({ onClose, onCreate }: { onClose: () => void; onCreate: (s: Skill) => void }) {
  const [name, setName] = useState("");
  const [when, setWhen] = useState("");
  const [steps, setSteps] = useState("");
  const create = () => {
    const n = name.trim();
    if (!n) return;
    const list = steps
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
    onCreate({ id: `skill-${n.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, name: n, sub: list[0] ?? "New skill", usedByLabel: "None yet", owner: "Joseph", when: when.trim() || "Whenever this job comes up.", steps: list, uses: [], usedBy: [] });
  };
  return (
    <Modal
      title="New skill"
      sub="Teach Hermes how your agency does one job."
      onClose={onClose}
      width={480}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!name.trim()} onClick={create}>
            Create skill
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Name</span>
        <input autoFocus className="input" placeholder="e.g. Scope a new project" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span className="label-sm">When to use</span>
        <input className="input" placeholder="e.g. After a first call with a new client" value={when} onChange={(e) => setWhen(e.target.value)} />
      </label>
      <label className="field">
        <span className="label-sm">Steps, one per line</span>
        <textarea className="input" rows={5} value={steps} onChange={(e) => setSteps(e.target.value)} />
      </label>
    </Modal>
  );
}
