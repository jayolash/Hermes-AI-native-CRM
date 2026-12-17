"use client";

/* Settings pages: rows live in bordered blocks (radius 10) split by border/table lines. */
import { useState } from "react";
import { CheckmarkCircle02Icon, Shield01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Avatar, HermesLogo, Icon, Tag } from "@/components/ui";

function Toggle({ label, initial = false }: { label: string; initial?: boolean }) {
  const [on, setOn] = useState(initial);
  return <button className="toggle" role="switch" aria-checked={on} aria-label={label} onClick={() => setOn(!on)} />;
}

export function Simple({ title, rows }: { title: string; rows: [string, string][] }) {
  const toggles = title === "Notifications";
  return (
    <>
      <h1>{title}</h1>
      <div className="settings-block">
        {rows.map(([k, v]) => (
          <div key={k} className="settings-row">
            <div className="text">
              <div>{k}</div>
              {toggles && <div className="sub">{v}</div>}
            </div>
            {toggles ? <Toggle label={k} initial /> : <span className="t-secondary">{v}</span>}
          </div>
        ))}
      </div>
    </>
  );
}

export function Profile() {
  return (
    <>
      <h1>Profile</h1>
      <div className="settings-block">
        <div className="settings-row">
          <Avatar name="Joseph Maiwada" size={40} />
          <div className="text">
            <div style={{ fontWeight: 500 }}>Joseph Maiwada</div>
            <div className="sub">joseph@acme.co</div>
          </div>
          <button className="btn btn-secondary">Change photo</button>
        </div>
        <label className="settings-row">
          <span className="text">Full name</span>
          <input className="input" style={{ maxWidth: 280 }} defaultValue="Joseph Maiwada" />
        </label>
        <label className="settings-row">
          <span className="text">Job title</span>
          <input className="input" style={{ maxWidth: 280 }} defaultValue="Founder" />
        </label>
      </div>
    </>
  );
}

export function Members() {
  const people = [
    { name: "Joseph Maiwada", email: "joseph@acme.co", role: "Owner" },
    { name: "Ada Nwosu", email: "ada@acme.co", role: "Admin" },
    { name: "Sam Lee", email: "sam@acme.co", role: "Member" },
  ];
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h1>Members</h1>
        <button className="btn btn-primary">Invite people</button>
      </div>
      <div className="settings-block">
        {people.map((p) => (
          <div key={p.email} className="settings-row">
            <Avatar name={p.name} size={28} />
            <div className="text">
              <div>{p.name}</div>
              <div className="sub">{p.email}</div>
            </div>
            <span className="t-secondary">{p.role}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export function Connections() {
  const items = [
    { name: "Gmail", sub: "joseph@acme.co", on: true },
    { name: "Google Calendar", sub: "Meetings and notes", on: true },
    { name: "Slack", sub: "Not connected", on: false },
    { name: "Notion", sub: "Not connected", on: false },
  ];
  return (
    <>
      <h1>Connections</h1>
      <div className="settings-block">
        {items.map((i) => (
          <div key={i.name} className="settings-row">
            <div className="text">
              <div>{i.name}</div>
              <div className="sub">{i.sub}</div>
            </div>
            {i.on ? (
              <span style={{ display: "inline-flex", gap: 6, alignItems: "center", color: "var(--crm-tag-green-fg)" }}>
                <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" /> Connected
              </span>
            ) : (
              <button className="btn btn-secondary">Connect</button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

/** S04: default level, "Always ask" toggles, "Never" rules and the audit log banner. */
export function HermesPermissions() {
  const [level, setLevel] = useState("Draft for approval");
  return (
    <>
      <h1>Hermes and permissions</h1>
      <section>
        <h2>Default level</h2>
        <div className="segmented" role="group" aria-label="Default level">
          {["Suggest only", "Draft for approval", "Act on routine work"].map((l) => (
            <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>
              {l}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>Always ask before</h2>
        <div className="settings-block">
          {[
            ["Sending an email", "Every outgoing email waits in the Daily Brief"],
            ["Sending an invoice", "Invoices go to the account owner first"],
            ["Changing a deal stage", "Hermes suggests the move; you confirm it"],
            ["Deleting anything", "Records, notes and files"],
          ].map(([k, v]) => (
            <div key={k} className="settings-row">
              <div className="text">
                <div>{k}</div>
                <div className="sub">{v}</div>
              </div>
              <Toggle label={k} initial />
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2>Never</h2>
        <div className="settings-block">
          {["Email anyone outside a client domain", "Read personal or HR email labels", "Share files outside the workspace"].map((r) => (
            <div key={r} className="settings-row">
              <span className="never-tile">
                <Icon icon={Cancel01Icon} color="var(--crm-tag-rose-fg)" />
              </span>
              <div className="text">{r}</div>
              <Tag hue="rose">Blocked</Tag>
            </div>
          ))}
        </div>
      </section>
      <div className="hermes-banner" style={{ alignSelf: "stretch" }}>
        <HermesLogo />
        <span style={{ flex: 1 }}>Every action Hermes takes is recorded in the audit log, with the source it used.</span>
        <Icon icon={Shield01Icon} color="var(--crm-tag-blue-fg)" />
        <button className="link">Open audit log</button>
      </div>
    </>
  );
}
