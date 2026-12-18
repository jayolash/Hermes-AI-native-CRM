import type { Hue } from "@/components/ui";

export type Meeting = {
  id: string;
  day: string;
  time: string;
  title: string;
  account: string;
  logo?: string;
  people: string[];
  /** The tag on the row; its hue also colours the 3px bar (M01). */
  tag: { label: string; hue: Hue };
  /** Internal meetings have a plain grey bar and no company logo. */
  internal?: boolean;
  /** Meetings that have already happened show under "Past". */
  past?: boolean;
};

// M01: today is Monday 14 December.
export const meetings: Meeting[] = [
  { id: "linear-qbr", day: "Today · Monday 14 December", time: "10:00–11:00", title: "Linear QBR", account: "Linear", logo: "#5E6AD2", people: ["Karri Saarinen", "Nan Yu", "Joseph Ade"], tag: { label: "Prep ready", hue: "green" } },
  { id: "notion-status", day: "Today · Monday 14 December", time: "12:30–13:00", title: "Notion status call", account: "Notion", people: ["Nan Yu", "Joseph Ade"], tag: { label: "Prep ready", hue: "green" } },
  { id: "sprint-review", day: "Today · Monday 14 December", time: "15:00–15:45", title: "Internal: sprint review", account: "Acme team", people: ["Joseph Ade", "Ada Nwosu", "Sam Lee", "Noah Okafor", "James Park"], tag: { label: "Internal", hue: "teal" }, internal: true },
  { id: "framer-weekly", day: "Today · Monday 14 December", time: "17:00–17:30", title: "Framer weekly", account: "Framer", people: ["Noah Okafor", "Ada Nwosu", "Joseph Ade"], tag: { label: "Preparing", hue: "amber" } },
  { id: "perplexity-intro", day: "Tomorrow · Tuesday 15 December", time: "09:30–10:00", title: "Perplexity intro", account: "Perplexity", people: ["Sarah Chen", "Joseph Ade"], tag: { label: "New contact", hue: "blue" } },
  { id: "asana-renewal", day: "Tomorrow · Tuesday 15 December", time: "14:00–15:00", title: "Asana renewal check-in", account: "Asana", people: ["Rebecca Hale", "Ada Nwosu", "Joseph Ade"], tag: { label: "At risk", hue: "rose" } },
  { id: "zoom-review", day: "Friday 11 December", time: "11:00–11:30", title: "Case study review", account: "Zoom", people: ["Sarah Chen", "Ada Nwosu"], tag: { label: "Notes ready", hue: "purple" }, past: true },
  { id: "stripe-kickoff", day: "Thursday 10 December", time: "16:00–17:00", title: "Docs redesign kickoff", account: "Stripe", people: ["James Park", "Ada Nwosu", "Sam Lee"], tag: { label: "Notes ready", hue: "purple" }, past: true },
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
  "zoom-review": {
    goal: "Pick the first two case studies and agree the publishing dates.",
    context: ["Three customer interviews done", "Sarah prefers short videos to written drafts"],
    talking: ["Which two stories go first", "Dates for January"],
    decisions: ["Lead with the Ramp and Vercel stories", "Publish on 12 and 26 January"],
    actions: [
      { label: "Send first draft of the Ramp story", owner: "Ada Nwosu", due: "Fri" },
      { label: "Book a Vercel follow-up interview", owner: "Sam Lee", due: "Tue" },
      { label: "Share the publishing calendar", owner: "Joseph Ade", due: "Mon" },
    ],
  },
};
