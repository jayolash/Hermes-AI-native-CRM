import type { AppName, Hue } from "@/components/ui";

/** What Hermes did, newest first (S08). The demo day is Monday 14 December. */
export type LogStatus = "Waiting for you" | "On its own" | "You approved" | "Blocked" | "Undone";
export type LogEntry = {
  id: string;
  day: string;
  time: string;
  title: string;
  /** What Hermes read to do it, or the rule that stopped it. */
  source: string;
  app: AppName;
  status: LogStatus;
  /** "undo" takes it back, a link opens it, and details open in a dialog. */
  action: { undo: true } | { label: "Open" | "Review"; href: string } | { label: "Open"; details: { label: string; value: string }[] };
};

export const statusHue: Record<LogStatus, Hue> = { "Waiting for you": "amber", "On its own": "teal", "You approved": "green", Blocked: "rose", Undone: "grey" };
export const APP_LABEL: Partial<Record<AppName, string>> = { gmail: "Gmail", "google-calendar": "Google Calendar" };

export const ACTIVITY: LogEntry[] = [
  { id: "l1", day: "Today", time: "06:20", title: "Drafted a reply to Nan Yu at Notion", source: "“Re: Launch page timing”", app: "gmail", status: "Waiting for you", action: { label: "Review", href: "/daily-brief" } },
  { id: "l2", day: "Today", time: "06:14", title: "Updated the Client plan for Notion", source: "Nan’s email on Sunday", app: "gmail", status: "On its own", action: { undo: true } },
  { id: "l3", day: "Today", time: "06:10", title: "Prepared notes for today’s 4 meetings", source: "Today’s events", app: "google-calendar", status: "On its own", action: { label: "Open", href: "/meetings" } },
  { id: "l4", day: "Today", time: "06:02", title: "Logged 12 emails to 5 accounts", source: "Your inbox", app: "gmail", status: "On its own", action: { undo: true } },
  { id: "l5", day: "Friday, 11 December", time: "17:05", title: "Moved Docs redesign to Negotiation", source: "Stripe SOW", app: "gmail", status: "You approved", action: { undo: true } },
  {
    id: "l6",
    day: "Friday, 11 December",
    time: "16:30",
    title: "Sent the weekly report to 4 clients",
    source: "Meeting notes",
    app: "gmail",
    status: "You approved",
    action: {
      label: "Open",
      details: [
        { label: "What Hermes did", value: "Emailed the weekly report to 4 clients from your Gmail" },
        { label: "What it read", value: "Meeting notes from the week" },
        { label: "Who approved it", value: "You, on Friday, 11 December at 16:30" },
        { label: "Can it be undone?", value: "No. A sent email can only be taken back for 10 seconds" },
      ],
    },
  },
  {
    id: "l7",
    day: "Friday, 11 December",
    time: "11:42",
    title: "Stopped a reply that offered Framer a discount",
    source: "Rule: Promise new scope, discounts or deadlines",
    app: "gmail",
    status: "Blocked",
    action: {
      label: "Open",
      details: [
        { label: "What Hermes did", value: "Stopped its own draft to Framer because it offered a discount" },
        { label: "Rule that stopped it", value: "Never promise new scope, discounts or deadlines" },
        { label: "What was sent", value: "Nothing. Framer didn’t get an email" },
      ],
    },
  },
];
