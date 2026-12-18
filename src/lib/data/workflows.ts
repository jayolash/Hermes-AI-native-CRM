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

/** A step in the B05 list sentence; icon names map to HugeIcons in the page. */
export type Chip = { label: string; icon: "won" | "slack" | "mail" | "calendar" | "clock" | "dollar" | "approval" | "send" | "hermes" | "deal" | "task" };

export type Workflow = {
  id: string;
  name: string;
  status: "Live" | "Draft" | "Paused";
  /** When it runs, in plain words (B05 subtitle). */
  trigger: string;
  chips: Chip[];
  /** Runs this month. */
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
    chips: [],
    runs: 0,
    template: true,
    blocks: [{ id: "new-trigger", kind: "Trigger", title: "Choose a trigger", desc: "When should Hermes start this workflow?", missingField: "Trigger" }],
  },
  {
    id: "new-client-onboarding",
    name: "New client onboarding",
    status: "Live",
    trigger: "When a deal moves to Won",
    chips: [
      { label: "Won", icon: "won" },
      { label: "Create Slack channel", icon: "slack" },
      { label: "Send welcome email", icon: "mail" },
      { label: "Book kickoff", icon: "calendar" },
    ],
    runs: 2,
    blocks: [
      { id: "b1", kind: "Trigger", title: "Deal moves to Won", desc: "Any pipeline", value: "Deals · Stage is Won" },
      { id: "b2", kind: "Action", title: "Create Slack channel", desc: "Named after the account, with the account team", value: "Slack · #client-name" },
      { id: "b3", kind: "Hermes step", title: "Send welcome email", desc: "Drafted from the signed SOW", value: "Skill: Welcome a new client" },
      { id: "b4", kind: "Approval", title: "Approve the welcome email", desc: "In Daily Brief", needsApproval: true },
      { id: "b5", kind: "Action", title: "Book kickoff", desc: "Google Calendar, with the primary contact", value: "Within 5 working days" },
    ],
  },
  {
    id: "retainer-overage",
    name: "Retainer overage",
    status: "Live",
    trigger: "When hours pass 90% of retainer",
    chips: [
      { label: "Hours > 90%", icon: "clock" },
      { label: "Draft overage invoice", icon: "dollar" },
      { label: "Approval", icon: "approval" },
      { label: "Send", icon: "send" },
    ],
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
    id: "inbound-lead",
    name: "Inbound lead",
    status: "Live",
    trigger: "When the website form is submitted",
    chips: [
      { label: "Form", icon: "mail" },
      { label: "Enrich and score", icon: "hermes" },
      { label: "Create deal", icon: "deal" },
      { label: "Draft reply", icon: "send" },
    ],
    runs: 9,
    blocks: [
      { id: "b1", kind: "Trigger", title: "Form submitted on website", desc: "Webflow contact form", value: "Webflow · Contact us" },
      { id: "b2", kind: "Hermes step", title: "Enrich and score", desc: "Find size, funding and the right contact", value: "Skill: Research an account" },
      { id: "b3", kind: "Action", title: "Create a deal in Lead", desc: "Owner: whoever is on intake this week", value: "Pipeline · Lead" },
      { id: "b4", kind: "Approval", title: "Approve the reply", desc: "In Daily Brief", needsApproval: true },
    ],
  },
  {
    id: "renewal-reminder",
    name: "Renewal reminder",
    status: "Draft",
    trigger: "60 days before contract end",
    chips: [
      { label: "60 days", icon: "calendar" },
      { label: "Prep renewal summary", icon: "hermes" },
      { label: "Task for owner", icon: "task" },
    ],
    runs: 0,
    blocks: [
      { id: "b1", kind: "Trigger", title: "60 days before contract end", desc: "Schedule", value: "Accounts · Contract end" },
      { id: "b2", kind: "Hermes step", title: "Prep renewal summary", desc: "Usage, health and open issues", value: "Skill: Renewal summary" },
      { id: "b3", kind: "Action", title: "Task for owner", desc: "Assigned to the account manager", value: "Due in 7 days" },
    ],
  },
];
