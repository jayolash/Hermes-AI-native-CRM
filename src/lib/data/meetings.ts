export type Meeting = {
  id: string;
  day: string;
  time: string;
  title: string;
  account: string;
  logo: string;
  people: string[];
  status: "Prep ready" | "Prepping" | "Needs input" | "Notes ready";
};

export const meetings: Meeting[] = [
  { id: "linear-qbr", day: "Today · Monday 14 Dec", time: "10:00–11:00", title: "Linear QBR", account: "Linear", logo: "#5E6AD2", people: ["Karri Saarinen", "Nan Yu", "Joseph Maiwada"], status: "Prep ready" },
  { id: "notion-status", day: "Today · Monday 14 Dec", time: "12:30–13:00", title: "Notion status call", account: "Notion", logo: "#1F1F1F", people: ["Nan Yu", "Joseph Maiwada"], status: "Prepping" },
  { id: "framer-weekly", day: "Today · Monday 14 Dec", time: "17:00–17:30", title: "Framer weekly", account: "Framer", logo: "#0A0A0A", people: ["Noah Okafor", "Ada Nwosu"], status: "Needs input" },
  { id: "asana-renewal", day: "Wednesday 16 Dec", time: "15:00–15:45", title: "Asana renewal", account: "Asana", logo: "#F06A6A", people: ["Rebecca Hale", "Joseph Maiwada"], status: "Needs input" },
  { id: "stripe-kickoff", day: "Wednesday 16 Dec", time: "16:00–17:00", title: "Docs redesign kickoff", account: "Stripe", logo: "#635BFF", people: ["James Park", "Ada Nwosu", "Sam Lee"], status: "Prepping" },
  { id: "loom-review", day: "Friday 11 Dec", time: "11:00–11:30", title: "Case study review", account: "Loom", logo: "#625DF5", people: ["Sarah Chen", "Ada Nwosu"], status: "Notes ready" },
];

export type MeetingDoc = {
  goal: string;
  context: string[];
  talking: string[];
  decisions?: string[];
  actions?: { label: string; owner: string; due: string }[];
};

export const meetingDocs: Record<string, MeetingDoc> = {
  "linear-qbr": {
    goal: "Agree the Q1 plan and renew the retainer at 40 hours a month.",
    context: ["Q4: 112 of 120 retainer hours used", "Shipped: changelog redesign, launch video", "Open: Q1 plan draft is with Karri since 8 Dec"],
    talking: ["Results from the changelog redesign (+18% signups)", "Q1 priorities and the 40-hour proposal", "Who approves invoices from January"],
  },
  "loom-review": {
    goal: "Pick the first two case studies and agree the publishing dates.",
    context: ["Three customer interviews done", "Sarah prefers Loom videos to written drafts"],
    talking: ["Which two stories go first", "Dates for January"],
    decisions: ["Lead with the Ramp and Vercel stories", "Publish on 12 and 26 January"],
    actions: [
      { label: "Send first draft of the Ramp story", owner: "Ada Nwosu", due: "Fri" },
      { label: "Book a Vercel follow-up interview", owner: "Sam Lee", due: "Tue" },
      { label: "Share the publishing calendar", owner: "Joseph Maiwada", due: "Mon" },
    ],
  },
};
