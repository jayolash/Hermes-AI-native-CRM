// C01: the twelve contacts in the Figma file. Shared by Contacts and the ⌘K menu.
export type Contact = {
  id: string;
  name: string;
  account: string; // account id
  title: string;
  email: string;
  phone: string;
  relationship: string;
  lastTouch: string;
  touchDays: number;
  next: string;
  owner: string;
  brief?: string;
};

export const initialContacts: Contact[] = [
  { id: "c1", name: "Nan Yu", account: "notion", title: "Head of Brand", email: "nan@notion.so", phone: "+1 415 555 0142", relationship: "Champion", lastTouch: "Yesterday · email", touchDays: 1, next: "Send final preview", owner: "Joseph Ade", brief: "Nan is your day-to-day contact at Notion and replies within hours. She approved the launch copy on Sunday and wants a status call on Thursday." },
  { id: "c2", name: "Karri Saarinen", account: "framer", title: "Founder", email: "karri@framer.com", phone: "+31 20 555 0187", relationship: "Decision maker", lastTouch: "2 days ago · call", touchDays: 2, next: "Approve SOW v2", owner: "Tom Briggs" },
  { id: "c3", name: "Dylan Field", account: "figma", title: "CEO", email: "dylan@figma.com", phone: "+1 415 555 0119", relationship: "Exec sponsor", lastTouch: "3 weeks ago · email", touchDays: 21, next: "Book Q1 planning", owner: "Joseph Ade" },
  { id: "c4", name: "Ivan Zhao", account: "notion", title: "CEO", email: "ivan@notion.so", phone: "+1 415 555 0163", relationship: "Exec sponsor", lastTouch: "1 month ago · meeting", touchDays: 30, next: "No action", owner: "Joseph Ade" },
  { id: "c5", name: "Patrick Collison", account: "stripe", title: "CEO", email: "patrick@stripe.com", phone: "+353 1 555 0134", relationship: "Cold", lastTouch: "4 months ago · email", touchDays: 120, next: "Reconnect in Jan", owner: "Joseph Ade" },
  { id: "c6", name: "Dustin Moskovitz", account: "asana", title: "Co-founder", email: "dustin@asana.com", phone: "+1 415 555 0178", relationship: "At risk", lastTouch: "37 days ago · email", touchDays: 37, next: "Follow up on renewal", owner: "Ada Nwosu" },
  { id: "c7", name: "Aravind Srinivas", account: "perplexity", title: "CEO", email: "aravind@perplexity.ai", phone: "+1 650 555 0191", relationship: "New", lastTouch: "Today · intro", touchDays: 0, next: "Reply to intro", owner: "Ada Nwosu" },
  { id: "c8", name: "Eric Yuan", account: "zoom", title: "CEO", email: "eric@zoom.us", phone: "+1 408 555 0125", relationship: "Champion", lastTouch: "1 week ago · meeting", touchDays: 7, next: "Send case study", owner: "Joseph Ade" },
  { id: "c9", name: "Daniela Amodei", account: "anthropic", title: "President", email: "daniela@anthropic.com", phone: "+1 415 555 0150", relationship: "Decision maker", lastTouch: "5 days ago · email", touchDays: 5, next: "Share pitch deck", owner: "Ada Nwosu" },
  { id: "c10", name: "Stewart Butterfield", account: "slack", title: "Advisor", email: "stewart@slack.com", phone: "+1 415 555 0104", relationship: "Champion", lastTouch: "2 weeks ago · call", touchDays: 14, next: "Ask for referral", owner: "Ada Nwosu" },
  { id: "c11", name: "Andy Jassy", account: "amazon", title: "CEO", email: "andy@amazon.com", phone: "+1 206 555 0111", relationship: "Cold", lastTouch: "6 months ago", touchDays: 180, next: "No action", owner: "Tom Briggs" },
  { id: "c12", name: "Alex Chriss", account: "paypal", title: "CEO", email: "alex@paypal.com", phone: "+1 408 555 0139", relationship: "New", lastTouch: "Today · form", touchDays: 0, next: "Qualify lead", owner: "Tom Briggs" },
];
