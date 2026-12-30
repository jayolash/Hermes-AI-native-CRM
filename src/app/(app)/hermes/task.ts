/*
 * H14: "Remind me to call Nan Yu on Thursday at 10". Small, easy to reverse
 * changes like this are done straight away, with Undo. This reads the task,
 * the day and the time out of the sentence.
 */
import { accounts } from "@/lib/data/accounts";
import { initialContacts } from "@/lib/data/contacts";

export type ParsedTask = {
  title: string;
  /** Name of the chat: "Call Nan Yu on Thursday". */
  chat: string;
  /** "Thursday 17 December at 10:00", or null when no day was given. */
  when: string | null;
  /** Short date for the task list: "Thu". */
  due: string;
  client?: string;
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TODAY = 14; // The demo day is Monday 14 December, as on the Daily Brief.
const ASK = /^(?:remind me to|add a task(?: to)?:?|create a task(?: to)?:?|\/task)\s+/i;
const TIME = /\s+at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i;
const DAY = /\s+(?:on\s+|by\s+)?(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function parseTask(q: string): ParsedTask | null {
  if (!ASK.test(q)) return null;
  let rest = q.replace(ASK, "").trim().replace(/[.!]+$/, "");
  const time = TIME.exec(rest);
  if (time) rest = rest.replace(TIME, "");
  const day = DAY.exec(rest);
  if (day) rest = rest.replace(DAY, "");
  const title = cap(rest.trim());
  if (!title) return null;

  let clock = "";
  if (time) {
    let h = Number(time[1]);
    if (/pm/i.test(time[3] ?? "") && h < 12) h += 12;
    if (/am/i.test(time[3] ?? "") && h === 12) h = 0;
    clock = ` at ${String(h).padStart(2, "0")}:${time[2] ?? "00"}`;
  }
  const word = (day?.[1] ?? (time ? "today" : "")).toLowerCase();
  const index = word === "today" ? 0 : word === "tomorrow" ? 1 : DAYS.findIndex((d) => d.toLowerCase() === word);
  // "Monday" said on a Monday means next week.
  const offset = word === "monday" ? 7 : index;
  const name = index >= 0 ? DAYS[offset % 7] : "";

  const lower = title.toLowerCase();
  const person = initialContacts.find((c) => lower.includes(c.name.toLowerCase()));
  const account = accounts.find((a) => (person ? a.id === person.account : new RegExp(`\\b${a.name}\\b`, "i").test(title)));

  return {
    title,
    chat: name ? `${title} on ${name}` : title,
    when: name ? `${name} ${TODAY + offset} December${clock}` : null,
    due: !name ? "No date" : offset === 0 ? "Today" : name.slice(0, 3),
    client: account?.name,
  };
}
