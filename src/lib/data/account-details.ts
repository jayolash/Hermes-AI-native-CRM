import type { Account } from "./accounts";
import type { Hue } from "@/components/ui";

/*
 * What the account panel and the account page show. Apple carries the exact
 * copy from the Figma screens (04 v2, 05 v2, 06 v2); other accounts get the
 * same shape built from their own fields.
 */

export type Task = { id: string; label: string; due: string; done: boolean; who: string };
export type Person = { name: string; title: string; role?: string };
export type AccountDeal = { title: string; stage: string; hue: Hue; value: string; close: string };
export type ActivityKind = "hermes" | "email" | "meeting" | "slack" | "deal" | "note";
export type ActivityItem = { kind: ActivityKind; who: string; text: string; sub?: string; when: string };
export type FileItem = { name: string; kind: "pdf" | "doc" | "sheet" | "deck"; size: string; when: string; from: string };

export type AccountDetails = {
  plan: { goal: string; status: string; done: string; updated: string };
  tasks: Task[];
  people: Person[];
  deals: AccountDeal[];
  activity: { day: string; items: ActivityItem[] }[];
  files: FileItem[];
  location: string;
  linkedin: string;
  source: string;
  stats: { pipeline: string; pipelineSub: string; won: string; wonSub: string; lastContact: string; lastContactSub: string; next: string; nextSub: string };
};

const stageHue: Record<string, Hue> = { Lead: "grey", Discovery: "blue", Proposal: "purple", Negotiation: "amber", Won: "green" };

const LOCATIONS: Record<string, string> = {
  apple: "Cupertino, CA",
  figma: "San Francisco, CA",
  notion: "San Francisco, CA",
  stripe: "Dublin, Ireland",
  anthropic: "San Francisco, CA",
  slack: "San Francisco, CA",
  asana: "San Francisco, CA",
  amazon: "Seattle, WA",
  perplexity: "San Francisco, CA",
  framer: "Amsterdam, Netherlands",
  zoom: "San Jose, CA",
  paypal: "San Jose, CA",
};

export function accountDetails(a: Account): AccountDetails {
  const first = a.contact.split(" ")[0];
  if (a.id === "apple") {
    return {
      plan: {
        goal: "Win the EMEA rollout for 12 business units after the pilot.",
        status: "Two regional teams replied to the proposal. Procurement wants a security review before signing.",
        done: "MSA signed and the EMEA kickoff is booked.",
        updated: "Updated 2d ago via Slack",
      },
      tasks: [
        { id: "t1", label: "Send pricing deck to procurement", due: "1w ago", done: true, who: "Joseph Maiwada" },
        { id: "t2", label: "Send SOC 2 pack to Joseph", due: "Fri", done: false, who: "Joseph Maiwada" },
        { id: "t3", label: "Prepare EMEA pilot pricing", due: "Next week", done: false, who: "Joseph Maiwada" },
      ],
      people: [
        { name: "Joseph Maiwada", title: "VP Procurement", role: "Decision maker" },
        { name: "Ada Nwosu", title: "Head of Regional Sales", role: "Champion" },
        { name: "Tom Briggs", title: "Security lead" },
        { name: "Lena Ortiz", title: "EMEA programme lead" },
      ],
      deals: [
        { title: "EMEA rollout, 12 units", stage: "Proposal", hue: "purple", value: "$840K", close: "Close 31 Jan" },
        { title: "Security add-on", stage: "Discovery", hue: "blue", value: "$400K", close: "Close 28 Feb" },
        { title: "US renewal 2026", stage: "Won", hue: "green", value: "$1.2M", close: "Closed 3 Mar" },
      ],
      activity: [
        {
          day: "Today",
          items: [
            { kind: "hermes", who: "Hermes", text: "drafted a follow-up to Joseph", sub: "Waiting for your approval", when: "09:12" },
            { kind: "email", who: "Joseph Maiwada", text: "emailed “Security documentation”", sub: "“Procurement needs the SOC 2 report before we sign…”", when: "08:40" },
          ],
        },
        {
          day: "Tuesday",
          items: [
            { kind: "meeting", who: "Meeting", text: "EMEA rollout review · 45 min", sub: "Hermes notes attached · 3 action items", when: "14:00" },
            { kind: "slack", who: "Ada Nwosu", text: "in #apple-acme: “Regional teams are on board.”", when: "11:05" },
          ],
        },
        {
          day: "Last week",
          items: [
            { kind: "deal", who: "Deal", text: "EMEA rollout moved to Proposal", sub: "$840K", when: "Mon" },
            { kind: "note", who: "You", text: "changed the owner to Joseph Maiwada", when: "Mon" },
          ],
        },
      ],
      files: [
        { name: "EMEA rollout proposal.pdf", kind: "pdf", size: "2.4 MB", when: "Tue", from: "Joseph Maiwada" },
        { name: "Pilot pricing v3.xlsx", kind: "sheet", size: "180 KB", when: "Mon", from: "You" },
        { name: "Security questionnaire.docx", kind: "doc", size: "96 KB", when: "Last week", from: "Tom Briggs" },
        { name: "QBR deck, Q4.pptx", kind: "deck", size: "8.1 MB", when: "3 Dec", from: "Ada Nwosu" },
      ],
      location: LOCATIONS.apple,
      linkedin: "/company/apple",
      source: "Hermes · from email",
      stats: { pipeline: "$1.24M", pipelineSub: "2 deals", won: "$3.6M", wonSub: "since 2023", lastContact: "3 days", lastContactSub: "Email from Joseph", next: "Fri 14:00", nextSub: "Security review" },
    };
  }

  const active = a.status === "Active client";
  const deals: AccountDeal[] = active
    ? [
        { title: `${a.name} retainer 2027`, stage: "Negotiation", hue: stageHue.Negotiation, value: "$120K", close: `Close ${a.renews ?? "31 Jan"}` },
        { title: "Expansion pilot", stage: "Discovery", hue: stageHue.Discovery, value: "$60K", close: "Close 28 Feb" },
      ]
    : [{ title: `${a.name} first project`, stage: "Lead", hue: stageHue.Lead, value: "$40K", close: "Close 15 Feb" }];

  return {
    plan: {
      goal: active ? `Renew the ${a.name} retainer and grow it by one team.` : `Turn ${a.name} into a paying client this quarter.`,
      status: a.churnRisk
        ? `No reply in ${a.lastTouchDays} days. Hermes flags this account as a churn risk.`
        : active
          ? `${first} is happy with delivery. Renewal talks start next month.`
          : `${first} asked for a proposal. Waiting on scope from their team.`,
      done: active ? "Renewal signed for 2027." : "First SOW signed.",
      updated: `Updated ${Math.min(a.lastTouchDays, 9)}d ago via email`,
    },
    tasks: [
      { id: "t1", label: `Send recap to ${first}`, due: "1w ago", done: true, who: a.owner },
      { id: "t2", label: active ? "Prepare renewal pricing" : "Draft the proposal", due: "Fri", done: false, who: a.owner },
      { id: "t3", label: `Book a call with ${first}`, due: "Next week", done: false, who: a.owner },
    ],
    people: [
      { name: a.contact, title: "Primary contact", role: "Decision maker" },
      { name: a.owner, title: "Account owner", role: "Owner" },
    ],
    deals,
    activity: [
      { day: "This week", items: [{ kind: "email", who: a.contact, text: a.lastTouch.split(" · ")[1] ?? "emailed you", when: a.lastTouch.split(" · ")[0] }] },
      { day: "Earlier", items: [{ kind: "note", who: "You", text: `added ${a.name} to Accounts`, when: a.created }] },
    ],
    files: [{ name: `${a.name} proposal.pdf`, kind: "pdf", size: "1.2 MB", when: "Last week", from: a.owner }],
    location: LOCATIONS[a.id] ?? "Unknown",
    linkedin: `/company/${a.id}`,
    source: "Added manually",
    stats: {
      pipeline: deals[0].value,
      pipelineSub: `${deals.length} deal${deals.length > 1 ? "s" : ""}`,
      won: active ? "$240K" : "$0",
      wonSub: active ? "since 2025" : "no deals yet",
      lastContact: a.lastTouch.split(" · ")[0].replace(" ago", ""),
      lastContactSub: a.lastTouch.split(" · ")[1] ?? "",
      next: "Thu 10:00",
      nextSub: "Check-in call",
    },
  };
}
