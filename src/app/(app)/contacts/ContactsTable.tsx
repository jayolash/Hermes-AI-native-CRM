"use client";

/*
 * Contacts (C01 list, C02 record panel). Clicking a row opens the 460px
 * side panel: avatar header, quick actions, Hermes brief, properties and
 * recent activity. Up/down arrows move between contacts.
 */
import { useEffect, useState } from "react";
import {
  Add01Icon,
  ArrangeByLettersAZIcon,
  ArrowDown01Icon,
  ArrowExpand01Icon,
  ArrowUp01Icon,
  Calendar03Icon,
  Cancel01Icon,
  Database01Icon,
  Download01Icon,
  FilterHorizontalIcon,
  LeftToRightListBulletIcon,
  Mail01Icon,
  MoreHorizontalIcon,
  Note01Icon,
} from "@hugeicons/core-free-icons";
import { AskHermesButton, Avatar, Breadcrumb, CompanyLogo, HermesLogo, Icon, Tag, type Hue } from "@/components/ui";
import { accounts } from "@/lib/data/accounts";

const relationshipHue: Record<string, Hue> = {
  Champion: "green",
  "Decision maker": "purple",
  "Exec sponsor": "purple",
  "At risk": "amber",
  Cold: "rose",
  New: "blue",
};

type Contact = { id: string; name: string; account: string; title: string; email: string; relationship: string; lastTouch: string; next: string; brief: string };

const contacts: Contact[] = [
  { id: "c1", name: "Nan Yu", account: "notion", title: "Head of Brand", email: "nan@notion.so", relationship: "Champion", lastTouch: "Sun", next: "Status call Thu", brief: "Happy with the launch page. Wants a short status call this week and asked about Q1 scope." },
  { id: "c2", name: "Noah Okafor", account: "framer", title: "Marketing Director", email: "noah@framer.com", relationship: "Decision maker", lastTouch: "Fri", next: "Approve invoice #1051", brief: "Approved the pricing copy. Agreed to pay for 6 overage hours on Friday’s call." },
  { id: "c3", name: "Rebecca Hale", account: "asana", title: "VP Marketing", email: "rebecca@asana.com", relationship: "At risk", lastTouch: "37d ago", next: "Book renewal call", brief: "No reply in 37 days. Renewal is on 15 Jan; last thread asked about budget cuts." },
  { id: "c4", name: "Karri Saarinen", account: "figma", title: "CEO", email: "karri@figma.com", relationship: "Exec sponsor", lastTouch: "Today", next: "QBR at 10:00", brief: "QBR today. Prep notes are ready; he’ll ask about the Q1 plan." },
  { id: "c5", name: "James Park", account: "stripe", title: "Design Lead", email: "james@stripe.com", relationship: "Decision maker", lastTouch: "Mon", next: "Legal review", brief: "Signed the docs redesign SOW this morning; legal review is the last step." },
  { id: "c6", name: "Sarah Chen", account: "zoom", title: "Content Manager", email: "sarah@zoom.us", relationship: "New", lastTouch: "2d ago", next: "Send case study", brief: "New contact from the case study series. Prefers short videos over email." },
  { id: "c7", name: "John Avery", account: "perplexity", title: "Growth Lead", email: "john@perplexity.ai", relationship: "New", lastTouch: "Yesterday", next: "Reply to inbound", brief: "Inbound lead for a brand refresh. Budget around $18k." },
  { id: "c8", name: "Simone Weber", account: "paypal", title: "Product Marketing", email: "simone@paypal.com", relationship: "Champion", lastTouch: "Tue", next: "Book Q1 planning", brief: "Pushing internally for the config microsite; needs a Q1 timeline." },
  { id: "c9", name: "Sara Malik", account: "slack", title: "Brand Producer", email: "sara@slack.com", relationship: "Cold", lastTouch: "3w ago", next: "Check in", brief: "Onboarding videos delivered and invoiced. Quiet since." },
];

const acc = (id: string) => accounts.find((a) => a.id === id) ?? accounts[0];

export function ContactsTable() {
  const [openId, setOpenId] = useState<string | null>(null);
  const idx = contacts.findIndex((c) => c.id === openId);
  const open = idx >= 0 ? contacts[idx] : null;

  // Arrow keys move between contacts while the panel is open; Escape closes it.
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
      if (e.key === "ArrowDown" && idx < contacts.length - 1) setOpenId(contacts[idx + 1].id);
      if (e.key === "ArrowUp" && idx > 0) setOpenId(contacts[idx - 1].id);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openId, idx]);

  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Contacts" />
        <AskHermesButton />
      </div>
      <div className="header-bar">
        <div className="header-group">
          <button className="btn btn-secondary">
            <Icon icon={Database01Icon} /> All Contacts <Icon icon={ArrowDown01Icon} />
          </button>
          <button className="btn btn-secondary">
            <Icon icon={LeftToRightListBulletIcon} /> Column settings <Icon icon={ArrowDown01Icon} />
          </button>
        </div>
        <div className="header-group tight">
          <button className="btn btn-secondary">
            <Icon icon={Download01Icon} /> Import
          </button>
          <button className="btn btn-primary">
            <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New Contact
          </button>
        </div>
      </div>
      <div className="header-bar">
        <div className="header-group">
          <button className="btn btn-secondary">
            <Icon icon={ArrangeByLettersAZIcon} /> Sort
          </button>
          <button className="btn btn-secondary">
            <Icon icon={FilterHorizontalIcon} /> Filters
          </button>
        </div>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 200 }}>Name</th>
              <th style={{ width: 160 }}>Account</th>
              <th style={{ width: 170 }}>Title</th>
              <th style={{ width: 190 }}>Email</th>
              <th style={{ width: 150 }}>Relationship</th>
              <th style={{ width: 110 }}>Last touch</th>
              <th style={{ width: 200 }}>Next step</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((c) => {
              const a = acc(c.account);
              return (
                <tr key={c.id} className={c.id === openId ? "selected" : undefined} onClick={() => setOpenId(c.id)} style={{ cursor: "pointer" }}>
                  <td>
                    <span className="cell-account">
                      <Avatar name={c.name} /> {c.name}
                    </span>
                  </td>
                  <td>
                    <span className="cell-account" style={{ gap: 8 }}>
                      <CompanyLogo name={a.name} src={a.logo} /> {a.name}
                    </span>
                  </td>
                  <td className="truncate">{c.title}</td>
                  <td>
                    <a className="link" href={`mailto:${c.email}`} onClick={(e) => e.stopPropagation()}>
                      {c.email}
                    </a>
                  </td>
                  <td>
                    <Tag hue={relationshipHue[c.relationship]}>{c.relationship}</Tag>
                  </td>
                  <td>{c.lastTouch}</td>
                  <td className="truncate">{c.next}</td>
                </tr>
              );
            })}
            <tr className="spacer-row" aria-hidden>
              {Array.from({ length: 7 }, (_, i) => (
                <td key={i} />
              ))}
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td className="num">{contacts.length} Contacts</td>
              {Array.from({ length: 6 }, (_, i) => (
                <td key={i} />
              ))}
            </tr>
          </tfoot>
        </table>
      </div>

      {open && (
        <aside className="side-panel" aria-label={`Contact: ${open.name}`}>
          <div className="panel-topbar">
            <button className="icon-btn" aria-label="Previous contact" disabled={idx <= 0} onClick={() => setOpenId(contacts[idx - 1].id)}>
              <Icon icon={ArrowUp01Icon} />
            </button>
            <button className="icon-btn" aria-label="Next contact" disabled={idx >= contacts.length - 1} onClick={() => setOpenId(contacts[idx + 1].id)}>
              <Icon icon={ArrowDown01Icon} />
            </button>
            <span style={{ flex: 1 }} />
            <button className="icon-btn" aria-label="Open full page">
              <Icon icon={ArrowExpand01Icon} />
            </button>
            <button className="icon-btn" aria-label="More">
              <Icon icon={MoreHorizontalIcon} />
            </button>
            <button className="icon-btn" aria-label="Close" onClick={() => setOpenId(null)}>
              <Icon icon={Cancel01Icon} />
            </button>
          </div>
          <div className="panel-header">
            <Avatar name={open.name} size={40} />
            <h2>{open.name}</h2>
            <span className="t-secondary">
              {open.title} at {acc(open.account).name}
            </span>
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <button className="btn btn-secondary">
                <Icon icon={Mail01Icon} /> Email
              </button>
              <button className="btn btn-secondary">
                <Icon icon={Note01Icon} /> Note
              </button>
              <button className="btn btn-subtle">
                <HermesLogo /> Ask Hermes
              </button>
            </div>
          </div>
          <div className="panel-body">
            <div className="hermes-banner" style={{ alignSelf: "stretch", alignItems: "flex-start" }}>
              <HermesLogo />
              <span>{open.brief}</span>
            </div>
            <div className="section-block">
              <div className="section-header" style={{ margin: 0 }}>
                <h2>Details</h2>
              </div>
              <div className="inner">
                {[
                  ["Account", acc(open.account).name],
                  ["Email", open.email],
                  ["Relationship", <Tag key="r" hue={relationshipHue[open.relationship]}>{open.relationship}</Tag>],
                  ["Last touch", open.lastTouch],
                  ["Next step", open.next],
                ].map(([k, v]) => (
                  <div key={k as string} className="prop-row">
                    <span className="k">{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="section-block">
              <div className="section-header" style={{ margin: 0 }}>
                <h2>Recent activity</h2>
              </div>
              <div className="inner" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { icon: Mail01Icon, text: `Email from ${open.name.split(" ")[0]}`, when: open.lastTouch },
                  { icon: Calendar03Icon, text: "Meeting: monthly check-in", when: "1w ago" },
                  { icon: Note01Icon, text: "Hermes updated the Client plan", when: "2w ago" },
                ].map((r) => (
                  <div key={r.text} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="avatar" style={{ width: 24, height: 24, background: "var(--crm-bg-control-subtle)" }}>
                      <Icon icon={r.icon} size={12} />
                    </span>
                    <span style={{ flex: 1 }}>{r.text}</span>
                    <span className="t-caption t-tertiary">{r.when}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
