/*
 * What Hermes may do (S04). Kept outside the page, so your choices are still
 * there when you come back from the activity log. In memory until there is a
 * backend, like the rest of the demo data.
 */
import { useSyncExternalStore } from "react";

export const LEVELS = [
  { name: "Read and suggest", means: "Hermes reads and suggests next steps. It doesn’t change or send anything." },
  { name: "Draft for approval", means: "Hermes prepares emails, invoices and updates, then waits for you to send them." },
  { name: "Act on routine work", means: "Hermes does routine work without asking, and waits for you on the actions below." },
];

/** Asks first when on. The value is what Hermes starts with. */
export const ASK_RULES: Record<string, boolean> = {
  "Sends anything with a price or invoice": true,
  "Emails a new contact for the first time": true,
  "Changes a deal stage to Won or Lost": true,
  "Books or moves a meeting": false,
};

/** Built in: nobody can switch these off. Only a person can delete. */
export const BUILT_IN_RULES = ["Promise new scope, discounts or deadlines", "Share one client’s information with another client", "Delete records or emails"];

export type Rule = { id: string; text: string };
export type Permissions = { level: string; ask: Record<string, boolean>; rules: Rule[] };

const DEFAULT_LEVEL = "Draft for approval";
const start: Permissions = { level: DEFAULT_LEVEL, ask: ASK_RULES, rules: [{ id: "r1", text: "Contact clients at weekends" }] };

let state = start;
const listeners = new Set<() => void>();

export function setPermissions(next: Permissions) {
  state = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const usePermissions = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => start,
  );

/** What "Reset to defaults" would change. Your own rules are never part of it. */
export function changesFromDefault(p: Permissions) {
  const onOff = (v: boolean) => (v ? "On" : "Off");
  return [
    ...(p.level === DEFAULT_LEVEL ? [] : [{ title: "Default level", from: p.level, to: DEFAULT_LEVEL }]),
    ...Object.keys(ASK_RULES)
      .filter((k) => p.ask[k] !== ASK_RULES[k])
      .map((k) => ({ title: k, from: onOff(p.ask[k]), to: onOff(ASK_RULES[k]) })),
  ];
}

export const resetPermissions = (p: Permissions): Permissions => ({ ...p, level: DEFAULT_LEVEL, ask: ASK_RULES });

/** "Hermes should never email on Sundays." becomes "Email on Sundays". */
export function tidyRule(text: string) {
  const t = text
    .trim()
    .replace(/^(?:hermes\s+)?(?:should\s+|must\s+|can\s+)?(?:never|not|don[’']?t|do not)\s+/i, "")
    .replace(/[.!\s]+$/, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Says a rule back in Hermes' words, so you can see it was understood (S04b). */
export function readBack(text: string) {
  const rule = tidyRule(text);
  if (!rule) return "";
  if (/weekend|saturday|sunday/i.test(rule) && /contact|email|message|write/i.test(rule)) {
    const days = /weekend/i.test(rule) || (/saturday/i.test(rule) && /sunday/i.test(rule)) ? "Saturday or Sunday" : /saturday/i.test(rule) ? "Saturday" : "Sunday";
    return `I won’t email or message clients on ${days}. Drafts will wait until ${days === "Saturday" ? "Sunday" : "Monday"}.`;
  }
  return `I won’t ${rule.charAt(0).toLowerCase()}${rule.slice(1)}. If a task needs it, I’ll stop and tell you.`;
}
