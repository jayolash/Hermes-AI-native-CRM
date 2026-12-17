export type BlockKind = "Trigger" | "Hermes step" | "Condition" | "Approval" | "Action";

export type Block = {
  id: string;
  kind: BlockKind;
  title: string;
  desc: string;
  value?: string;
  needsApproval?: boolean;
  missingField?: string; // name of a required field that is empty
};

export type Workflow = {
  id: string;
  name: string;
  status: "Live" | "Draft" | "Paused";
  trigger: string;
  steps: string[];
  runs: number;
  blocks: Block[];
  /** The blank template "New workflow" opens; not listed. */
  template?: boolean;
};

// Colour of each block's type tab (design.md 14.6).
export const kindHue = {
  Trigger: "blue",
  "Hermes step": "purple",
  Condition: "amber",
  Approval: "magenta",
  Action: "green",
} as const;

export const workflows: Workflow[] = [
  {
    id: "new",
    name: "Untitled workflow",
    status: "Draft",
    trigger: "Choose a trigger",
    steps: [],
    runs: 0,
    template: true,
    blocks: [{ id: "new-trigger", kind: "Trigger", title: "Choose a trigger", desc: "When should Hermes start this workflow?", missingField: "Trigger" }],
  },
  {
    id: "retainer-overage",
    name: "Retainer overage",
    status: "Live",
    trigger: "Retainer hours pass 90%",
    steps: ["Draft overage invoice", "Ask the account owner", "Send invoice"],
    runs: 3,
    blocks: [
      { id: "b1", kind: "Trigger", title: "Retainer hours pass 90%", desc: "Checked daily from time tracking", value: "Every day at 8:00 · Harvest" },
      { id: "b2", kind: "Hermes step", title: "Draft overage invoice", desc: "Bill hours above the retainer at the overage rate", value: "Skill: Draft an invoice" },
      { id: "b3", kind: "Condition", title: "Amount is over $500", desc: "", value: "Invoice total  >  $500" },
      { id: "b4", kind: "Approval", title: "Ask the account owner", desc: "In Daily Brief and Notifications", needsApproval: true },
      { id: "b5", kind: "Action", title: "Send invoice and log on account", desc: "Gmail, then add to the account timeline", value: "To: not set", missingField: "To" },
    ],
  },
  {
    id: "new-inbound-lead",
    name: "New inbound lead",
    status: "Live",
    trigger: "Form submitted on website",
    steps: ["Enrich the company", "Create a deal in Lead", "Draft a reply"],
    runs: 14,
    blocks: [
      { id: "b1", kind: "Trigger", title: "Form submitted on website", desc: "Webflow contact form", value: "Webflow · Contact us" },
      { id: "b2", kind: "Hermes step", title: "Enrich the company", desc: "Find size, funding and the right contact", value: "Skill: Research an account" },
      { id: "b3", kind: "Action", title: "Create a deal in Lead", desc: "Owner: whoever is on intake this week", value: "Pipeline · Lead" },
      { id: "b4", kind: "Approval", title: "Approve the reply", desc: "In Daily Brief", needsApproval: true },
    ],
  },
  {
    id: "weekly-report",
    name: "Weekly client report",
    status: "Draft",
    trigger: "Every Friday at 16:00",
    steps: ["Summarise the week", "Ask the account owner", "Email each client"],
    runs: 0,
    blocks: [
      { id: "b1", kind: "Trigger", title: "Every Friday at 16:00", desc: "Schedule", value: "Fridays · 16:00" },
      { id: "b2", kind: "Hermes step", title: "Summarise the week", desc: "Hours, highlights and next week’s plan", value: "Skill: Weekly client report" },
      { id: "b3", kind: "Approval", title: "Ask the account owner", desc: "In Daily Brief", needsApproval: true },
      { id: "b4", kind: "Action", title: "Email each client", desc: "Gmail", value: "To: primary contact" },
    ],
  },
];
