export const stages = ["Lead", "Discovery", "Proposal", "Negotiation", "Won"] as const;
export type Stage = (typeof stages)[number];
export type Priority = "High" | "Medium" | "Low";

export type Deal = {
  id: string;
  title: string;
  account: string; // account name
  logo: string;
  value: number;
  priority: Priority;
  close: string;
  next: string;
  owner: string;
  days: number;
  stage: Stage;
  atRisk?: boolean;
  suggestion?: { to: Stage; why: string };
};

export const initialDeals: Deal[] = [
  { id: "d1", title: "Q1 retainer", account: "Notion", logo: "#1F1F1F", value: 18000, priority: "High", close: "Jan 17", next: "New inbound lead", owner: "Joseph Ade", days: 2, stage: "Lead", atRisk: true },
  { id: "d2", title: "Merchant onboarding UX", account: "PayPal", logo: "#3D3D3D", value: 40000, priority: "Medium", close: "Jan 24", next: "Reply to inbound form", owner: "Ada Nwosu", days: 5, stage: "Lead" },
  { id: "d3", title: "Pitch deck and site", account: "Anthropic", logo: "#D97757", value: 35000, priority: "High", close: "Jan 10", next: "Share deck by Friday", owner: "Joseph Ade", days: 4, stage: "Discovery" },
  { id: "d4", title: "Case study series", account: "Zoom", logo: "#625DF5", value: 12000, priority: "Low", close: "Feb 3", next: "Send case study", owner: "Ada Nwosu", days: 9, stage: "Discovery" },
  { id: "d5", title: "Brand refresh", account: "Perplexity", logo: "#20808D", value: 24000, priority: "High", close: "Dec 30", next: "Waiting on SOW v2", owner: "Joseph Ade", days: 6, stage: "Proposal", suggestion: { to: "Negotiation", why: "Karri signed SOW v2 this morning." } },
  { id: "d6", title: "Config microsite", account: "Figma", logo: "#F24E1E", value: 60000, priority: "Medium", close: "Jan 15", next: "Book Q1 planning", owner: "Joseph Ade", days: 3, stage: "Proposal" },
  { id: "d7", title: "2026 renewal", account: "Asana", logo: "#F06A6A", value: 48000, priority: "High", close: "Jan 15", next: "No reply in 37 days", owner: "Joseph Ade", days: 37, stage: "Negotiation", atRisk: true },
  { id: "d8", title: "Docs redesign", account: "Stripe", logo: "#635BFF", value: 80000, priority: "Medium", close: "Jan 31", next: "Legal review", owner: "Ada Nwosu", days: 8, stage: "Negotiation" },
  { id: "d9", title: "Launch page", account: "Notion", logo: "#1F1F1F", value: 30000, priority: "Low", close: "Dec 18", next: "Kickoff 18 Dec", owner: "Joseph Ade", days: 0, stage: "Won" },
  { id: "d10", title: "Onboarding videos", account: "Framer", logo: "#0A0A0A", value: 22000, priority: "Medium", close: "Dec 12", next: "Invoice sent", owner: "Ada Nwosu", days: 0, stage: "Won" },
];

export const priorityHue = { High: "rose", Medium: "amber", Low: "teal" } as const;

export function shortMoney(v: number) {
  return v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`;
}
export function fullMoney(v: number) {
  return `$${v.toLocaleString("en-US")}`;
}

/* ---------- C06 deal record ---------- */
export type DealTask = { id: string; label: string; due: string; done: boolean };
export type DealAction = { label: string; kind: "move" | "draft"; to?: Stage; icon?: "dollar" | "mail" | "calendar" };
export type DealDetail = {
  term: string;
  closeLong: string;
  contact: string;
  source: string;
  probability: number;
  insight: string;
  actions: DealAction[];
  tasks: DealTask[];
};

/** d5 is the deal Figma C06 shows; the other deals follow the same pattern. */
export const dealDetails: Record<string, DealDetail> = {
  d1: {
    term: "retainer, 3 months",
    closeLong: "17 Jan 2027",
    contact: "Nan Yu",
    source: "Inbound form",
    probability: 20,
    insight: "Nan asked about a Q1 retainer two days ago and hasn’t had a reply, so this deal is at risk. Suggest replying today and booking a discovery call.",
    actions: [{ label: "Move to Discovery", kind: "move", to: "Discovery" }, { label: "Draft reply", kind: "draft", icon: "mail" }],
    tasks: [{ id: "t1", label: "Reply to Nan about the retainer", due: "Today", done: false }],
  },
  d2: {
    term: "project, 3 months",
    closeLong: "24 Jan 2027",
    contact: "Blessing Ude",
    source: "Inbound form",
    probability: 25,
    insight: "Blessing asked for a merchant onboarding audit and mentioned a February deadline. Suggest replying with two time slots.",
    actions: [{ label: "Move to Discovery", kind: "move", to: "Discovery" }, { label: "Draft reply", kind: "draft", icon: "mail" }],
    tasks: [{ id: "t1", label: "Reply to inbound form", due: "Today", done: false }],
  },
  d3: {
    term: "project, 8 weeks",
    closeLong: "10 Jan 2027",
    contact: "Deborah Eze",
    source: "Referral from Figma",
    probability: 40,
    insight: "Deborah liked the first draft of the deck on Thursday and asked for the site plan by Friday.",
    actions: [{ label: "Move to Proposal", kind: "move", to: "Proposal" }, { label: "Draft follow-up", kind: "draft", icon: "mail" }],
    tasks: [
      { id: "t1", label: "Send deck draft to Deborah", due: "Done", done: true },
      { id: "t2", label: "Share deck by Friday", due: "Fri", done: false },
    ],
  },
  d4: {
    term: "3 case studies",
    closeLong: "3 Feb 2027",
    contact: "Linda Obi",
    source: "Existing client",
    probability: 30,
    insight: "Linda hasn’t opened the last case study yet. Suggest sending it again with a short note.",
    actions: [{ label: "Move to Proposal", kind: "move", to: "Proposal" }, { label: "Draft note", kind: "draft", icon: "mail" }],
    tasks: [{ id: "t1", label: "Send case study", due: "Tue", done: false }],
  },
  d5: {
    term: "project, 3 months",
    closeLong: "30 Dec 2026",
    contact: "Karri Saarinen",
    source: "Referral from Notion",
    probability: 80,
    insight: "Karri signed SOW v2 this morning (attached in Gmail). The value went from $20k to $24k after adding motion design. Suggest moving to Negotiation and preparing the first invoice.",
    actions: [{ label: "Move to Negotiation", kind: "move", to: "Negotiation" }, { label: "Draft first invoice", kind: "draft", icon: "dollar" }],
    tasks: [
      { id: "t1", label: "Send SOW v2 to Karri", due: "Done", done: true },
      { id: "t2", label: "Approve SOW v2", due: "Today", done: false },
      { id: "t3", label: "Plan kickoff for January", due: "Fri", done: false },
    ],
  },
  d6: {
    term: "project, 10 weeks",
    closeLong: "15 Jan 2027",
    contact: "David Okafor",
    source: "Existing client",
    probability: 60,
    insight: "David asked to plan Q1 before the holidays. Suggest booking a planning call for Wednesday.",
    actions: [{ label: "Move to Negotiation", kind: "move", to: "Negotiation" }, { label: "Draft invite", kind: "draft", icon: "calendar" }],
    tasks: [{ id: "t1", label: "Book Q1 planning", due: "Wed", done: false }],
  },
  d7: {
    term: "renewal, 12 months",
    closeLong: "15 Jan 2027",
    contact: "Rebecca Musa",
    source: "Renewal",
    probability: 35,
    insight: "No reply from Rebecca in 37 days, and the renewal is on 15 Jan. Suggest a short check-in from you rather than another proposal.",
    actions: [{ label: "Draft check-in", kind: "draft", icon: "mail" }],
    tasks: [{ id: "t1", label: "Check in with Rebecca", due: "Today", done: false }],
  },
  d8: {
    term: "project, 4 months",
    closeLong: "31 Jan 2027",
    contact: "James Bello",
    source: "Outbound",
    probability: 70,
    insight: "Stripe legal has the contract. James expects comments back by next Tuesday.",
    actions: [{ label: "Move to Won", kind: "move", to: "Won" }, { label: "Draft nudge", kind: "draft", icon: "mail" }],
    tasks: [{ id: "t1", label: "Follow up on legal review", due: "Tue", done: false }],
  },
  d9: {
    term: "project, 6 weeks",
    closeLong: "18 Dec 2026",
    contact: "Michael Adeyemi",
    source: "Existing client",
    probability: 100,
    insight: "Won on 18 Dec. Kickoff is booked; Hermes will send the welcome pack the day before.",
    actions: [{ label: "Draft welcome pack", kind: "draft", icon: "mail" }],
    tasks: [{ id: "t1", label: "Kickoff 18 Dec", due: "Fri", done: false }],
  },
  d10: {
    term: "project, 5 weeks",
    closeLong: "12 Dec 2026",
    contact: "Noah Okafor",
    source: "Referral from Notion",
    probability: 100,
    insight: "Won on 12 Dec and the first invoice is sent. Payment is due on 11 Jan.",
    actions: [{ label: "Draft thank-you", kind: "draft", icon: "mail" }],
    tasks: [{ id: "t1", label: "Send invoice", due: "Done", done: true }],
  },
};

const STAGE_PROBABILITY: Record<string, number> = { Lead: 10, Discovery: 25, Proposal: 50, Negotiation: 75, Won: 100 };
/** Detail for any deal, including new or imported ones. */
export function detailFor(d: Deal): DealDetail {
  return (
    dealDetails[d.id] ?? {
      term: "project",
      closeLong: d.close || "Not set",
      contact: d.owner,
      source: "Added by hand",
      probability: STAGE_PROBABILITY[d.stage] ?? 50,
      insight: d.next ? `Next step: ${d.next}.` : "Hermes will add notes here as emails and meetings come in.",
      actions: [],
      tasks: [],
    }
  );
}
