import type { Hue } from "@/components/ui";

// Demo data, copied from the Figma file (screen 01 Accounts list).
// Category -> hue is fixed everywhere (design.md 6.6).
export const categoryHue: Record<string, Hue> = {
  Product: "amber",
  "Design Tool": "teal",
  "Task Management": "purple",
  Payment: "rose",
  "Artificial Intelligence": "blue",
  Communication: "magenta",
};
export const categories = Object.keys(categoryHue);

export type Status = "Active client" | "Prospect";
export const statuses: Status[] = ["Active client", "Prospect"];

export type Account = {
  id: string;
  name: string;
  logo?: string; // image in /public/logos; letter tile when missing
  tile?: string; // letter tile colour for accounts without a logo image
  category: string;
  description: string;
  domain: string;
  headcount: string;
  revenue: number; // USD
  funding: number; // USD
  fundingYear: string; // year, or "Public company"
  contact: string;
  owner: string;
  status: Status;
  churnRisk?: boolean;
  retainer?: number; // USD per month
  renews?: string;
  lastTouchDays: number;
  lastTouch: string;
  created: string;
};

/** The person signed in. "My accounts" are the ones they own. */
export const currentUser = "Joseph Maiwada";

export const initialAccounts: Account[] = [
  { id: "apple", name: "Apple", logo: "/logos/apple.png", category: "Product", description: "Global hardware and services account; potential opportunity across 12 regional business units.", domain: "apple.com", headcount: "100,000+", revenue: 391e9, funding: 3e9, fundingYear: "2025", contact: "Joseph Maiwada", owner: "Joseph Maiwada", status: "Active client", retainer: 45000, renews: "15 Jan", lastTouchDays: 3, lastTouch: "3 days ago · Email from Joseph", created: "12 Mar 2026" },
  { id: "figma", name: "Figma", logo: "/logos/figma.png", category: "Design Tool", description: "Design platform with 4 enterprise teams evaluating centralized account management.", domain: "figma.com", headcount: "1,000–5,000", revenue: 300e6, funding: 100e6, fundingYear: "2024", contact: "David Okafor", owner: "Joseph Maiwada", status: "Active client", retainer: 18000, renews: "2 Feb", lastTouchDays: 5, lastTouch: "5 days ago · Meeting with David", created: "4 Apr 2026" },
  { id: "notion", name: "Notion", logo: "/logos/notion.png", category: "Task Management", description: "Workspace platform serving 100+ employees across product, sales, and operations teams.", domain: "notion.so", headcount: "500–1,000", revenue: 250e6, funding: 250e6, fundingYear: "2024", contact: "Michael Adeyemi", owner: "Joseph Maiwada", status: "Active client", churnRisk: true, retainer: 4200, renews: "18 Dec", lastTouchDays: 41, lastTouch: "41 days ago · Proposal sent, no reply", created: "20 Jan 2026" },
  { id: "stripe", name: "Stripe", logo: "/logos/stripe.png", category: "Payment", description: "Payments infrastructure provider processing transactions across 40+ markets.", domain: "stripe.com", headcount: "5,000–10,000", revenue: 5.1e9, funding: 5.1e9, fundingYear: "2023", contact: "James Bello", owner: "Joseph Maiwada", status: "Active client", retainer: 22000, renews: "31 Jan", lastTouchDays: 1, lastTouch: "Yesterday · SOW signed", created: "8 Feb 2026" },
  { id: "anthropic", name: "Anthropic", logo: "/logos/anthropic.png", category: "Artificial Intelligence", description: "AI provider exploring enterprise sales workflows and AI-assisted pipeline management.", domain: "anthropic.com", headcount: "1,000–5,000", revenue: 4e9, funding: 4e9, fundingYear: "2025", contact: "Deborah Eze", owner: "Ada Nwosu", status: "Prospect", lastTouchDays: 4, lastTouch: "4 days ago · Deck shared", created: "2 Nov 2026" },
  { id: "slack", name: "Slack", logo: "/logos/slack.png", category: "Communication", description: "Collaboration platform with 8 internal teams involved in enterprise account operations.", domain: "slack.com", headcount: "5,000–10,000", revenue: 1.5e9, funding: 1.5e9, fundingYear: "2018", contact: "Sarah Lawal", owner: "Ada Nwosu", status: "Active client", retainer: 9000, renews: "12 Mar", lastTouchDays: 6, lastTouch: "6 days ago · Invoice sent", created: "15 May 2026" },
  { id: "asana", name: "Asana", logo: "/logos/asana.png", category: "Task Management", description: "Work management platform; potential integration opportunity across 3 enterprise sales workflows.", domain: "asana.com", headcount: "1,000–5,000", revenue: 723e6, funding: 723e6, fundingYear: "2020", contact: "Rebecca Musa", owner: "Ada Nwosu", status: "Active client", churnRisk: true, retainer: 3000, renews: "15 Jan", lastTouchDays: 36, lastTouch: "36 days ago · Q3 report call", created: "3 Mar 2026" },
  { id: "amazon", name: "Amazon", logo: "/logos/amazon.png", category: "Product", description: "Multi-business account spanning AWS, e-commerce, and logistics, with several stakeholder groups.", domain: "amazon.com", headcount: "100,000+", revenue: 638e9, funding: 8.5e9, fundingYear: "2022", contact: "David Okoro", owner: "Tom Briggs", status: "Prospect", lastTouchDays: 12, lastTouch: "12 days ago · Intro call", created: "9 Sep 2026" },
  { id: "perplexity", name: "Perplexity", logo: "/logos/perplexity.png", category: "Artificial Intelligence", description: "AI search company scaling its business partnerships and enterprise customer pipeline.", domain: "perplexity.ai", headcount: "500–1,000", revenue: 100e6, funding: 500e6, fundingYear: "2025", contact: "John Ade", owner: "Ada Nwosu", status: "Prospect", lastTouchDays: 2, lastTouch: "2 days ago · Inbound lead", created: "14 Dec 2026" },
  { id: "framer", name: "Framer", logo: "/logos/framer.png", category: "Design Tool", description: "Website-building platform expanding its enterprise customer base and sales operations.", domain: "framer.com", headcount: "100–500", revenue: 50e6, funding: 3e9, fundingYear: "2025", contact: "Simon Peters", owner: "Tom Briggs", status: "Prospect", lastTouchDays: 6, lastTouch: "6 days ago · Waiting on SOW v2", created: "21 Oct 2026" },
  { id: "zoom", name: "Zoom", logo: "/logos/zoom.png", category: "Communication", description: "Communications provider managing enterprise renewals, account growth, and cross-selling opportunities.", domain: "zoom.us", headcount: "5,000–10,000", revenue: 4.7e9, funding: 100e6, fundingYear: "2020", contact: "Linda Obi", owner: "Joseph Maiwada", status: "Active client", retainer: 2400, renews: "28 Feb", lastTouchDays: 33, lastTouch: "33 days ago · Invoice #1042 paid", created: "6 Jun 2026" },
  { id: "paypal", name: "PayPal", logo: "/logos/paypal.png", category: "Payment", description: "Digital payments provider with enterprise merchant relationships across multiple markets.", domain: "paypal.com", headcount: "10,000–50,000", revenue: 31.8e9, funding: 0, fundingYear: "Public company", contact: "Blessing Ude", owner: "Tom Briggs", status: "Active client", retainer: 12000, renews: "30 Apr", lastTouchDays: 9, lastTouch: "9 days ago · QBR booked", created: "11 Jul 2026" },
];

/** Back-compat for screens that only read the list. */
export const accounts = initialAccounts;

/** Smallest headcount in the band, for "Headcount is at least" filters. */
export function headcountMin(h: string): number {
  const n = h.replace(/,/g, "").match(/\d+/);
  return n ? Number(n[0]) : 0;
}

/** $391.0B, $723M, $50K: compact money with one decimal for billions (design.md section 8). */
export function money(v: number): string {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${Math.round(v / 1e6)}M`;
  if (v >= 1e3) return `$${Math.round(v / 1e3)}K`;
  return `$${v}`;
}

/** Footer totals drop the decimal: $1,077B. */
export function moneyTotal(v: number): string {
  if (v >= 1e9) return `$${Math.round(v / 1e9).toLocaleString("en-US")}B`;
  return money(v);
}
