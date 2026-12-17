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
  { id: "d1", title: "Brand refresh", account: "Perplexity", logo: "#20808D", value: 18000, priority: "Medium", close: "Jan 17", next: "New inbound lead", owner: "Joseph Maiwada", days: 2, stage: "Lead" },
  { id: "d2", title: "Merchant onboarding UX", account: "Amazon", logo: "#3D3D3D", value: 40000, priority: "High", close: "Jan 24", next: "Reply to inbound form", owner: "Ada Nwosu", days: 5, stage: "Lead" },
  { id: "d3", title: "Pitch deck and site", account: "Anthropic", logo: "#D97757", value: 35000, priority: "High", close: "Jan 10", next: "Share deck by Friday", owner: "Joseph Maiwada", days: 4, stage: "Discovery" },
  { id: "d4", title: "Case study series", account: "Zoom", logo: "#625DF5", value: 12000, priority: "Low", close: "Feb 3", next: "Send case study", owner: "Ada Nwosu", days: 9, stage: "Discovery" },
  { id: "d5", title: "Q1 retainer", account: "Framer", logo: "#0A0A0A", value: 24000, priority: "Medium", close: "Dec 30", next: "Waiting on SOW v2", owner: "Joseph Maiwada", days: 6, stage: "Proposal" },
  { id: "d6", title: "Config microsite", account: "PayPal", logo: "#E6456A", value: 60000, priority: "High", close: "Jan 15", next: "Book Q1 planning", owner: "Joseph Maiwada", days: 3, stage: "Proposal" },
  { id: "d7", title: "2026 renewal", account: "Asana", logo: "#F06A6A", value: 48000, priority: "High", close: "Jan 15", next: "No reply in 37 days", owner: "Joseph Maiwada", days: 37, stage: "Negotiation", atRisk: true },
  { id: "d8", title: "Docs redesign", account: "Stripe", logo: "#635BFF", value: 80000, priority: "Medium", close: "Jan 31", next: "Legal review", owner: "Ada Nwosu", days: 8, stage: "Negotiation", suggestion: { to: "Won", why: "Stripe signed the SOW in Gmail this morning." } },
  { id: "d9", title: "Launch page", account: "Notion", logo: "#1F1F1F", value: 30000, priority: "Low", close: "Dec 18", next: "Kickoff 18 Dec", owner: "Joseph Maiwada", days: 0, stage: "Won" },
  { id: "d10", title: "Onboarding videos", account: "Slack", logo: "#4A154B", value: 22000, priority: "Medium", close: "Dec 12", next: "Invoice sent", owner: "Ada Nwosu", days: 0, stage: "Won" },
];

export const priorityHue = { High: "rose", Medium: "amber", Low: "teal" } as const;

export function shortMoney(v: number) {
  return v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`;
}
export function fullMoney(v: number) {
  return `$${v.toLocaleString("en-US")}`;
}
