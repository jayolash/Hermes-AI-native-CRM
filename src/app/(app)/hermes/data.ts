/*
 * Hermes demo content: the chats in the history list (H05), the canned
 * answers, the drafts Hermes asks you to approve (H07/H08) and the canvases
 * (H06). Copy is from Figma where Figma has it; the rest is written in the
 * same voice. A real backend replaces this file.
 */
import { initialDeals, fullMoney } from "@/lib/data/deals";

export type SourceIcon = "mail" | "slack" | "calendar" | "clock" | "note";
export type Source = { label: string; icon: SourceIcon; href: string };

export type ApprovalItem = {
  id: string;
  kind: "email" | "task";
  title: string;
  sub: string;
  /** Shown once it's done (H09). */
  doneSub: string;
  account: string;
  to?: string;
  subject?: string;
  body?: string[];
  note?: string;
  status: "waiting" | "sent" | "saved" | "discarded";
  checked: boolean;
};

export type Reply =
  | { kind: "attention"; step: number; stopped?: boolean; showSteps?: boolean; drafted?: boolean; briefed?: boolean }
  | { kind: "approval"; items: ApprovalItem[]; state: "waiting" | "done" | "rejected" }
  | { kind: "canvas"; text: string; canvas: string; pills?: string[] }
  | { kind: "text"; text: string; sources?: Source[]; canvas?: string };

export type Turn = { id: string; q: string; reply: Reply };

export type Chat = {
  id: string;
  /** Name in the history list. */
  label: string;
  /** Title in the chat header. */
  title: string;
  group: "Today" | "Previous 7 days" | "Older";
  date: string;
  turns: Turn[];
  /** Shown in the composer when Hermes is missing a source (H11). */
  missing?: { text: string; connect: string };
};

export type CanvasDoc = {
  id: string;
  title: string;
  /** Name on the card in the chat and in search. */
  card: string;
  cardSub: string;
  searchSub: string;
  date: string;
  chat: string;
  meta: string;
  alert?: string;
  bars?: { name: string; used: number; limit: number }[];
  sections: { heading: string; bullets: string[] }[];
  /** Copy used by "Make it shorter" and "Add next week's plan". */
  short?: { heading: string; bullets: string[] }[];
  plan?: { heading: string; bullets: string[] };
};

// The six steps Hermes shows while it works (H04).
export const ATTENTION_STEPS = [
  { label: "Searched Gmail", meta: "38 emails from 9 clients" },
  { label: "Read meeting notes", meta: "6 meetings" },
  { label: "Checked Slack", meta: "#notion-acme, #asana-acme +2" },
  { label: "Comparing logged hours with each retainer", meta: "" },
  { label: "Matching invoices to each client", meta: "" },
  { label: "Ranking clients by urgency", meta: "" },
];

// H05: the three clients and the sources behind them.
export const ATTENTION = {
  text: "3 clients need attention this week. Notion is the most urgent: they asked twice about the delayed launch page and haven’t had a reply in 6 days.",
  rows: [
    { id: "notion", status: "At risk", hue: "rose" as const, note: "Asked twice about the launch page delay. No reply in 6 days.", refs: [1, 2] },
    { id: "asana", status: "Gone quiet", hue: "amber" as const, note: "No email or meeting for 36 days. Retainer renews 15 Jan.", refs: [3] },
    { id: "framer", status: "Over hours", hue: "amber" as const, note: "Used 46 of 40 retainer hours. Overage not discussed yet.", refs: [4] },
  ],
  sources: [
    { label: "Email from Nan Yu · 4 Dec", icon: "mail", href: "/accounts/notion" },
    { label: "#notion-acme · Slack", icon: "slack", href: "/accounts/notion" },
    { label: "Asana · last meeting 4 Nov", icon: "calendar", href: "/accounts/asana" },
    { label: "Framer time log", icon: "clock", href: "/accounts/framer" },
  ] as Source[],
};

// H07/H08: what "Draft replies for all 3" prepares.
export function draftApprovals(): ApprovalItem[] {
  return [
    {
      id: "a1",
      kind: "email",
      title: "Reply to Nan Yu · Notion",
      sub: "Re: Launch page timing. Apologises for the delay, confirms 18 Dec, offers a call on Thursday.",
      doneSub: "Sent from your Gmail · logged to the account",
      account: "notion",
      to: "Nan Yu",
      subject: "Re: Launch page timing",
      body: [
        "Hi Nan,",
        "Sorry for the slow reply on the launch page, that’s on us. The copy review took longer than planned. The page is now set to go live on Wednesday 18 December, and I’ll send the final preview on Monday.",
        "Would a 20-minute call on Thursday at 10:00 work to walk through it together?",
        "Best,\nJoseph",
      ],
      note: "Written from Nan’s emails on 2 and 4 Dec and the new date in #notion-acme. Tone matched to your last 20 emails to Notion.",
      status: "waiting",
      checked: true,
    },
    {
      id: "a2",
      kind: "email",
      title: "Check in with Asana",
      sub: "Shares the Q3 results and asks for 20 minutes before the 15 Jan renewal.",
      doneSub: "Sent from your Gmail · logged to the account",
      account: "asana",
      to: "Rebecca Musa",
      subject: "Q3 results and the January renewal",
      body: [
        "Hi Rebecca,",
        "I hope the Q3 report was useful. The short version: sign-ups from the new onboarding flow are up 18%, and support tickets about setup are down by a third.",
        "Your retainer renews on 15 January. Could we find 20 minutes before then to talk about what you’d like from Q1?",
        "Best,\nJoseph",
      ],
      note: "Written from the Q3 report and your last meeting with Asana on 4 Nov. Tone matched to your last 12 emails to Asana.",
      status: "waiting",
      checked: true,
    },
    {
      id: "a3",
      kind: "email",
      title: "Tell Framer about the overage",
      sub: "46 of 40 hours used. Proposes billing 6 hours ($900) or moving them to January.",
      doneSub: "Sent from your Gmail · logged to the account",
      account: "framer",
      to: "Karri Saarinen",
      subject: "December retainer hours",
      body: [
        "Hi Karri,",
        "A quick heads-up on hours: we’ve used 46 of the 40 retainer hours this month, mostly on the extra pricing page rounds.",
        "We can bill the 6 extra hours ($900) on this invoice, or move them into January’s retainer. Which works better for you?",
        "Best,\nJoseph",
      ],
      note: "Written from the Framer time log and the pricing page thread in #framer-acme. Tone matched to your last 15 emails to Framer.",
      status: "waiting",
      checked: true,
    },
    {
      id: "a4",
      kind: "task",
      title: "Create task: call Nan Yu",
      sub: "Thursday 10:00, linked to Notion",
      doneSub: "Added to your tasks · Thu 10:00",
      account: "notion",
      status: "waiting",
      checked: true,
    },
  ];
}

// H06 and the other documents Hermes has written.
export const CANVASES: CanvasDoc[] = [
  {
    id: "weekly",
    title: "Weekly client report",
    card: "Weekly client report · 5–11 Dec",
    cardSub: "Document · 4 clients · edited just now",
    searchSub: "Document · 4 clients",
    date: "11 Dec",
    chat: "weekly",
    meta: "5–11 December 2026 · prepared by Hermes for Joseph Ade",
    alert: "Framer used 46 of 40 hours. Agree the overage before more work starts.",
    bars: [
      { name: "Notion", used: 31, limit: 40 },
      { name: "Asana", used: 12, limit: 30 },
      { name: "Framer", used: 46, limit: 40 },
      { name: "Linear", used: 18, limit: 24 },
    ],
    sections: [
      {
        heading: "Highlights",
        bullets: [
          "Notion: launch page moved to 18 Dec after copy review. Nan Yu asked for a status call.",
          "Asana: Q3 report delivered. No reply yet; renewal on 15 Jan.",
          "Linear: two new feature pages live, 12% more sign-ups in the first week.",
        ],
      },
    ],
    short: [
      {
        heading: "Highlights",
        bullets: ["Notion: launch on 18 Dec.", "Asana: Q3 report sent; renewal 15 Jan.", "Linear: sign-ups up 12%."],
      },
    ],
    plan: {
      heading: "Next week",
      bullets: ["Notion: launch on Wednesday and a status call on Thursday.", "Framer: agree the 6 extra hours before new work.", "Linear: start the Q1 roadmap pages."],
    },
  },
  {
    id: "notion-proposal",
    title: "Notion Q4 proposal · v2",
    card: "Notion Q4 proposal · v2",
    cardSub: "Document · edited by you",
    searchSub: "Document · edited by you",
    date: "Today",
    chat: "notion",
    meta: "Prepared for Nan Yu and Ivan Zhao · v2",
    sections: [
      { heading: "Scope", bullets: ["The launch page, ready on 18 Dec.", "Two landing pages for the January campaign.", "Design support for the help centre."] },
      { heading: "Price", bullets: ["Monthly retainer of $8,500 for 40 hours.", "First invoice on 5 Jan, then monthly."] },
    ],
  },
  {
    id: "framer-onboarding",
    title: "Framer onboarding proposal",
    card: "Framer onboarding proposal",
    cardSub: "Document · sent 21 Nov",
    searchSub: "Document · sent 21 Nov",
    date: "21 Nov",
    chat: "framer-onboarding",
    meta: "Sent to Karri Saarinen on 21 Nov",
    sections: [
      { heading: "Plan", bullets: ["Week 1: kickoff and access to the brand files.", "Week 2: brand workshop with the Framer team.", "Then weekly design reviews on Fridays."] },
      { heading: "Retainer", bullets: ["40 hours a month, reviewed every quarter."] },
    ],
  },
];

export const canvasById = (id: string) => CANVASES.find((c) => c.id === id)!;

function pipelineText() {
  const open = initialDeals.filter((d) => d.stage !== "Won");
  const by = new Map<string, { n: number; v: number }>();
  for (const d of open) {
    const x = by.get(d.owner) ?? { n: 0, v: 0 };
    by.set(d.owner, { n: x.n + 1, v: x.v + d.value });
  }
  const parts = [...by.entries()].sort((a, b) => b[1].v - a[1].v).map(([o, x]) => `${o.split(" ")[0]} owns ${x.n} open deals worth ${fullMoney(x.v)}`);
  return `${parts.join("; ")}. The biggest single deal is Docs redesign for Stripe at $80,000, now in Negotiation.`;
}

export function seedChats(): Chat[] {
  return [
    {
      id: "attention",
      label: "Clients with no contact in 30 days",
      title: "Clients that need attention",
      group: "Today",
      date: "Today",
      turns: [{ id: "t1", q: "Which clients need attention this week?", reply: { kind: "attention", step: ATTENTION_STEPS.length } }],
    },
    {
      id: "linear",
      label: "Prep for Linear QBR",
      title: "Prep for Linear QBR",
      group: "Today",
      date: "Today",
      turns: [
        {
          id: "t1",
          q: "Prep me for the Linear QBR tomorrow",
          reply: {
            kind: "text",
            text: "Here’s your one-page prep for tomorrow at 14:00 with Karri and Nan. Sign-ups are up 12% since the two new feature pages went live, and they’ve used 18 of 24 retainer hours. Nan wants to talk about the Q1 roadmap, so I put that first.",
            sources: [{ label: "Linear QBR prep", icon: "calendar", href: "/meetings/linear-qbr" }],
          },
        },
      ],
    },
    {
      id: "notion",
      label: "Draft Q4 proposal for Notion",
      title: "Draft Q4 proposal for Notion",
      group: "Today",
      date: "Today",
      turns: [
        {
          id: "t1",
          q: "Draft a Q4 proposal for Notion",
          reply: { kind: "text", text: "Here’s v2: the proposal covers the launch page, two landing pages and a monthly retainer of $8,500. The first invoice goes out on 5 Jan.", canvas: "notion-proposal" },
        },
      ],
    },
    {
      id: "weekly",
      label: "Weekly report: all retainers",
      title: "Weekly client report",
      group: "Previous 7 days",
      date: "11 Dec",
      turns: [
        {
          id: "t1",
          q: "/weekly Draft this week’s report for all retainers",
          reply: {
            kind: "canvas",
            text: "Here’s the draft. I used 42 logged hours, 9 Slack threads and 3 meetings. Framer is over its hours, so I flagged it at the top.",
            canvas: "weekly",
            pills: ["Make it shorter for the client", "Add next week’s plan"],
          },
        },
      ],
    },
    {
      id: "zoom",
      label: "Why did Zoom go quiet?",
      title: "Why did Zoom go quiet?",
      group: "Previous 7 days",
      date: "10 Dec",
      turns: [
        {
          id: "t1",
          q: "Why did Zoom go quiet?",
          reply: {
            kind: "text",
            text: "Zoom went quiet after the case study review on 11 Dec. Eric asked for changes to two quotes and nobody replied; our last email was 33 days ago. Invoice #1042 is paid, so it isn’t about billing.",
            sources: [{ label: "Case study review · 11 Dec", icon: "calendar", href: "/meetings/zoom-review" }],
          },
        },
      ],
    },
    {
      id: "slack",
      label: "Import contacts from Slack",
      title: "What Framer said in Slack",
      group: "Previous 7 days",
      date: "9 Dec",
      missing: { text: "Hermes needs access to Framer’s shared Slack channel", connect: "Slack" },
      turns: [
        {
          id: "t1",
          q: "What did the Framer team say in Slack yesterday?",
          reply: {
            kind: "text",
            text: "I can’t read Framer’s shared Slack channel yet, because it lives in their workspace, not yours. Here’s what I found in email instead: Noah asked for the hero video by Friday and approved the pricing page copy.",
            sources: [{ label: "Email from Noah Okafor · yesterday", icon: "mail", href: "/accounts/framer" }],
          },
        },
      ],
    },
    {
      id: "pipeline",
      label: "Pipeline by owner",
      title: "Pipeline by owner",
      group: "Previous 7 days",
      date: "8 Dec",
      turns: [{ id: "t1", q: "Show me the pipeline by owner", reply: { kind: "text", text: pipelineText(), sources: [{ label: "Deals board", icon: "note", href: "/deals" }] } }],
    },
    {
      id: "framer-onboarding",
      label: "Onboarding plan for Framer",
      title: "Onboarding plan for Framer",
      group: "Older",
      date: "21 Nov",
      turns: [
        {
          id: "t1",
          q: "Write an onboarding plan for Framer",
          reply: { kind: "text", text: "Here’s the plan: a kickoff in week 1, a brand workshop in week 2, then weekly design reviews on Fridays. You sent it to Karri on 21 Nov.", canvas: "framer-onboarding" },
        },
      ],
    },
    {
      id: "stripe",
      label: "Pricing for Stripe pilot",
      title: "Pricing for Stripe pilot",
      group: "Older",
      date: "4 Dec",
      turns: [
        {
          id: "t1",
          q: "How should we price the Stripe pilot?",
          reply: { kind: "text", text: "I’d send a shorter proposal for the pilot, 6 weeks, fixed fee. If it goes well, move to the $22,000 monthly retainer in February.", sources: [{ label: "Stripe · docs redesign deal", icon: "note", href: "/deals?open=d8" }] },
        },
      ],
    },
  ];
}

/** The text Hermes wrote in a chat, for search snippets. */
export function chatText(c: Chat): string {
  return c.turns
    .map((t) => {
      const r = t.reply;
      if (r.kind === "attention") return ATTENTION.text;
      if (r.kind === "approval") return r.items.map((i) => i.title).join(". ");
      return r.text;
    })
    .join(" ");
}

/** "…the proposal covers … $8,500…": the clause around the first match, from the word before it. */
export function snippet(text: string, term: string): string | null {
  const i = text.toLowerCase().indexOf(term.toLowerCase());
  if (i < 0) return null;
  const before = text.slice(0, i).trimEnd();
  const start = before.lastIndexOf(" ") + 1;
  const rest = text.slice(start);
  const stop = rest.search(/\.(\s|$)/);
  let s = stop > 0 ? rest.slice(0, stop) : rest;
  if (s.length > 96) s = s.slice(0, 96).replace(/\s+\S*$/, "");
  return `…${s}…`;
}

// H02/H03 composer menus live in Composer.tsx; these are the chips on H06.
export const DEFAULT_PILLS = ["Make it shorter for the client", "Add next week’s plan"];
