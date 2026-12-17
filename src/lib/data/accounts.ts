import type { Hue } from "@/components/ui";

// Demo data. Category -> hue is fixed everywhere (design.md 6.6).
export const categoryHue: Record<string, Hue> = {
  Product: "amber",
  "Design Tool": "teal",
  "Task Management": "purple",
  Payment: "rose",
  "Artificial Intelligence": "blue",
  Communication: "magenta",
};

export type Account = {
  id: string;
  name: string;
  logo: string; // tile colour for the letter logo
  category: string;
  description: string;
  domain: string;
  headcount: string;
  revenue: number; // USD
  funding: number; // USD
  fundingYear: string;
  contact: string;
};

export const accounts: Account[] = [
  { id: "notion", name: "Notion", logo: "#1F1F1F", category: "Task Management", description: "Workspace platform serving 100+ teams; launch page retainer", domain: "notion.so", headcount: "500–1,000", revenue: 250e6, funding: 250e6, fundingYear: "2024", contact: "Nan Yu" },
  { id: "framer", name: "Framer", logo: "#0A0A0A", category: "Design Tool", description: "Website-building platform expanding into enterprise", domain: "framer.com", headcount: "100–500", revenue: 50e6, funding: 3e9, fundingYear: "2025", contact: "Noah Okafor" },
  { id: "asana", name: "Asana", logo: "#F06A6A", category: "Task Management", description: "Work management platform; renewal due in January", domain: "asana.com", headcount: "1,000–5,000", revenue: 723e6, funding: 723e6, fundingYear: "2020", contact: "Rebecca Hale" },
  { id: "linear", name: "Linear", logo: "#5E6AD2", category: "Product", description: "Issue tracking for product teams; QBR this week", domain: "linear.app", headcount: "100–500", revenue: 100e6, funding: 82e6, fundingYear: "2025", contact: "Karri Saarinen" },
  { id: "stripe", name: "Stripe", logo: "#635BFF", category: "Payment", description: "Payments infrastructure provider; brand refresh pitch", domain: "stripe.com", headcount: "5,000–10,000", revenue: 5.1e9, funding: 5.1e9, fundingYear: "2023", contact: "James Park" },
  { id: "loom", name: "Loom", logo: "#625DF5", category: "Communication", description: "Async video messaging; onboarding video series", domain: "loom.com", headcount: "100–500", revenue: 120e6, funding: 130e6, fundingYear: "2021", contact: "Sarah Chen" },
  { id: "perplexity", name: "Perplexity", logo: "#20808D", category: "Artificial Intelligence", description: "AI search company scaling its business plan", domain: "perplexity.ai", headcount: "500–1,000", revenue: 100e6, funding: 500e6, fundingYear: "2025", contact: "John Avery" },
  { id: "pitch", name: "Pitch", logo: "#E6456A", category: "Design Tool", description: "Presentation software; template marketplace launch", domain: "pitch.com", headcount: "100–500", revenue: 30e6, funding: 85e6, fundingYear: "2024", contact: "Simone Weber" },
  { id: "anthropic", name: "Anthropic", logo: "#D97757", category: "Artificial Intelligence", description: "AI provider exploring enterprise agency partners", domain: "anthropic.com", headcount: "1,000–5,000", revenue: 4e9, funding: 4e9, fundingYear: "2025", contact: "Deborah Lin" },
  { id: "slack", name: "Slack", logo: "#4A154B", category: "Communication", description: "Collaboration platform with 8 integration partners", domain: "slack.com", headcount: "5,000–10,000", revenue: 1.5e9, funding: 1.5e9, fundingYear: "2018", contact: "Sara Malik" },
  { id: "mercury", name: "Mercury", logo: "#3D3D3D", category: "Payment", description: "Banking for startups; quarterly campaign work", domain: "mercury.com", headcount: "500–1,000", revenue: 500e6, funding: 300e6, fundingYear: "2024", contact: "David Moore" },
  { id: "cal", name: "Cal.com", logo: "#111827", category: "Product", description: "Open scheduling infrastructure; docs redesign", domain: "cal.com", headcount: "50–100", revenue: 12e6, funding: 25e6, fundingYear: "2022", contact: "Blessing Ade" },
];

/** $391.0B, $723M, $50K: compact money with one decimal for billions (design.md section 8). */
export function money(v: number): string {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${Math.round(v / 1e6)}M`;
  if (v >= 1e3) return `$${Math.round(v / 1e3)}K`;
  return `$${v}`;
}
