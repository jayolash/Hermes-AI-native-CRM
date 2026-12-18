"use client";

/*
 * Settings panels (S01 Profile, S02 Members, S03 Connections, S04 Hermes and
 * permissions, S05 Billing, S07 Security, plus Notifications and General). Rows sit in
 * bordered blocks split by table lines. Every control here does something:
 * edits save on blur with a toast, toggles flip, menus act.
 */
import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Add01Icon,
  ArrowDown01Icon,
  Cancel01Icon,
  CreditCardIcon,
  Plug01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { Avatar, HermesLogo, Icon, Tag } from "@/components/ui";
import { Toast } from "@/components/Toast";
import { Modal, usePopover } from "@/components/Overlay";
import { ShaderEffect } from "@figma/expressive-components";
import * as stripes from "@/lib/custom-effects/thin-diagonal-lines";

/* ---------------- Shared bits ---------------- */

function useToast() {
  const [msg, setMsg] = useState<{ message: string; undo?: () => void } | null>(null);
  const close = useCallback(() => setMsg(null), []);
  const node = msg ? <Toast message={msg.message} onUndo={msg.undo} onClose={close} /> : null;
  return { say: (message: string, undo?: () => void) => setMsg({ message, undo }), node };
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return <button className="toggle" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />;
}

function Row({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="settings-row">
      <div className="text">
        <div>{title}</div>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {children}
    </div>
  );
}

/** A row with an Edit button that opens an inline editor (S01 Writing style). */
function EditRow({ title, value, shown, multiline, onSave }: { title: string; value: string; shown?: string; multiline?: boolean; onSave: (v: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const save = () => {
    if (draft == null) return;
    if (draft.trim() && draft.trim() !== value) onSave(draft.trim());
    setDraft(null);
  };
  if (draft == null)
    return (
      <Row title={title} sub={shown ?? value}>
        <button className="btn btn-subtle" onClick={() => setDraft(value)}>
          <Icon icon="edit" /> Edit
        </button>
      </Row>
    );
  return (
    <div className="settings-row column">
      <div>{title}</div>
      {multiline ? (
        <textarea autoFocus className="textarea" rows={3} aria-label={title} value={draft} onChange={(e) => setDraft(e.target.value)} />
      ) : (
        <input
          autoFocus
          className="input"
          aria-label={title}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setDraft(null);
          }}
        />
      )}
      <div className="row-end">
        <button className="btn btn-secondary" onClick={() => setDraft(null)}>
          Cancel
        </button>
        <button className="btn btn-primary" onClick={save}>
          Save
        </button>
      </div>
    </div>
  );
}

/** A small native select dressed as a secondary button (Owner ▾, English (UK) ▾). */
function SelectButton({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="select-btn settings-select">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Icon icon={ArrowDown01Icon} />
    </label>
  );
}

/* ---------------- S01 Profile ---------------- */

const TIME_ZONES = ["Africa/Lagos (GMT+1)", "Europe/London (GMT+0)", "America/New_York (GMT−5)", "America/Los_Angeles (GMT−8)", "Asia/Singapore (GMT+8)"];
const LANGUAGES = ["English (UK)", "English (US)", "French", "German", "Spanish"];

export function Profile() {
  const { say, node } = useToast();
  const [photo, setPhoto] = useState<string | null>("/avatars/a0.png");
  const [form, setForm] = useState({ name: "Joseph Ade", title: "Founder, Acme", email: "joseph@acme.co", tz: TIME_ZONES[0] });
  const [saved, setSaved] = useState(form);
  const [signature, setSignature] = useState("Best, Joseph · Acme");
  const [callMe, setCallMe] = useState("Joseph");
  const [learn, setLearn] = useState(true);
  const [lang, setLang] = useState("English (UK)");

  const field = (k: keyof typeof form, label: string, type = "text") => (
    <label className="field">
      <span className="label-sm">{label}</span>
      <input
        className="input"
        type={type}
        value={form[k]}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        onBlur={() => {
          if (form[k] === saved[k]) return;
          if (!form[k].trim()) return setForm({ ...form, [k]: saved[k] });
          setSaved(form);
          say(`${label} saved`);
        }}
      />
    </label>
  );

  return (
    <>
      <div className="row-inline" style={{ gap: 16 }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="profile-photo" src={photo} alt="Your photo" />
        ) : (
          <Avatar name={form.name} size={56} />
        )}
        <label className="btn btn-secondary">
          Change photo
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setPhoto(URL.createObjectURL(f));
                say("Photo updated");
              }
            }}
          />
        </label>
        <button
          className="btn btn-subtle"
          disabled={!photo}
          onClick={() => {
            const before = photo;
            setPhoto(null);
            say("Photo removed", () => setPhoto(before));
          }}
        >
          Remove
        </button>
      </div>

      <div className="grid-2">
        {field("name", "Full name")}
        {field("title", "Job title")}
        {field("email", "Email", "email")}
        <label className="field">
          <span className="label-sm">Time zone</span>
          <select
            className="select"
            value={form.tz}
            onChange={(e) => {
              setForm({ ...form, tz: e.target.value });
              setSaved({ ...saved, tz: e.target.value });
              say("Time zone saved");
            }}
          >
            {TIME_ZONES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      <section>
        <h2>Writing style</h2>
        <div className="settings-block">
          <EditRow
            title="What Hermes calls you"
            value={callMe}
            shown={`${callMe} · used in briefs, chats and drafts`}
            onSave={(v) => {
              setCallMe(v);
              say(`Hermes will call you ${v}`);
            }}
          />
          <EditRow
            title="Email signature"
            value={signature}
            multiline
            onSave={(v) => {
              setSignature(v);
              say("Signature saved");
            }}
          />
          <Row title="Let Hermes learn my tone" sub="From emails I send. Used for drafts written as me.">
            <Toggle
              label="Let Hermes learn my tone"
              on={learn}
              onChange={(v) => {
                setLearn(v);
                say(v ? "Hermes will learn your tone" : "Hermes stopped learning your tone");
              }}
            />
          </Row>
          <Row title="Language for drafts" sub={lang}>
            <SelectButton
              label="Language for drafts"
              value={lang}
              options={LANGUAGES}
              onChange={(v) => {
                setLang(v);
                say(`Drafts will be written in ${v}`);
              }}
            />
          </Row>
        </div>
      </section>
      {node}
    </>
  );
}

/* ---------------- S07 Security ---------------- */

type Device = { id: string; name: string; where: string; current?: boolean };
const DEVICES: Device[] = [
  { id: "mac", name: "Chrome on Mac · This device", where: "Lagos, NG · Active now", current: true },
  { id: "iphone", name: "Safari on iPhone", where: "Lagos, NG · Last active 2 hours ago" },
  { id: "windows", name: "Chrome on Windows", where: "Ibadan, NG · Last active 3 days ago" },
];

export function Security() {
  const { say, node } = useToast();
  const [twoStep, setTwoStep] = useState(false);
  const [settingUp, setSettingUp] = useState(false);
  const [email, setEmail] = useState("joseph@acme.co");
  const [changing, setChanging] = useState(false);
  const [devices, setDevices] = useState(DEVICES);
  const others = devices.filter((d) => !d.current);

  const signOut = (ids: string[], message: string) => {
    const before = devices;
    setDevices(devices.filter((d) => !ids.includes(d.id)));
    say(message, () => setDevices(before));
  };

  return (
    <>
      <section>
        <h2>Sign-in</h2>
        <div className="settings-block">
          <Row
            title="Two-step verification"
            sub={twoStep ? "On · a code from your authenticator app is asked for at sign-in" : "Off · Hermes can send email for you, so we recommend turning this on"}
          >
            {twoStep ? (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setTwoStep(false);
                  say("Two-step verification turned off", () => setTwoStep(true));
                }}
              >
                Turn off
              </button>
            ) : (
              <button className="btn btn-secondary" onClick={() => setSettingUp(true)}>
                Set up
              </button>
            )}
          </Row>
          <Row title="Google account" sub={`${email} · used to sign in`}>
            <button className="btn btn-subtle" onClick={() => setChanging(true)}>
              Change
            </button>
          </Row>
        </div>
      </section>

      <section>
        <h2>Where you are signed in</h2>
        <div className="settings-block">
          {devices.map((d) => (
            <Row key={d.id} title={d.name} sub={d.where}>
              {!d.current && (
                <button className="btn-link" onClick={() => signOut([d.id], `Signed out of ${d.name}`)}>
                  Sign out
                </button>
              )}
            </Row>
          ))}
        </div>
      </section>

      <button
        className="btn btn-secondary btn-md"
        style={{ alignSelf: "flex-start" }}
        disabled={others.length === 0}
        onClick={() => signOut(others.map((d) => d.id), `Signed out of ${others.length} other ${others.length === 1 ? "device" : "devices"}`)}
      >
        Sign out of all other devices
      </button>

      {settingUp && (
        <TwoStepModal
          onClose={() => setSettingUp(false)}
          onDone={() => {
            setSettingUp(false);
            setTwoStep(true);
            say("Two-step verification is on");
          }}
        />
      )}
      {changing && (
        <ChangeEmailModal
          current={email}
          onClose={() => setChanging(false)}
          onSave={(v) => {
            setChanging(false);
            setEmail(v);
            say(`You now sign in with ${v}`);
          }}
        />
      )}
      {node}
    </>
  );
}

/** No Figma screen: the smallest set-up flow, an authenticator key and a 6-digit check. */
function TwoStepModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [code, setCode] = useState("");
  return (
    <Modal
      title="Set up two-step verification"
      sub="Add Hermes to an authenticator app, then enter the 6-digit code it shows."
      onClose={onClose}
      width={440}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={code.length !== 6} onClick={onDone}>
            Turn on
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Set-up key</span>
        <input className="input" readOnly value="HRMS 7Q4K 2WXA 9PLM" onFocus={(e) => e.target.select()} />
      </label>
      <label className="field">
        <span className="label-sm">6-digit code</span>
        <input
          autoFocus
          className="input"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        />
      </label>
    </Modal>
  );
}

/** No Figma screen: switch the Google account used to sign in. */
function ChangeEmailModal({ current, onClose, onSave }: { current: string; onClose: () => void; onSave: (v: string) => void }) {
  const [v, setV] = useState("");
  const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) && v !== current;
  return (
    <Modal
      title="Change sign-in account"
      sub={`You sign in with ${current}. Hermes keeps your workspace and connections.`}
      onClose={onClose}
      width={440}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!ok} onClick={() => onSave(v)}>
            Continue with Google
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Google account</span>
        <input autoFocus className="input" type="email" placeholder="you@company.com" value={v} onChange={(e) => setV(e.target.value)} />
      </label>
    </Modal>
  );
}

/* ---------------- Notifications (no Figma screen; same row pattern) ---------------- */

export function Notifications() {
  const { say, node } = useToast();
  const [on, setOn] = useState<Record<string, boolean>>({ Approvals: true, Mentions: true, "Daily Brief email": true, "Deal at risk": true, "Weekly summary": false });
  const rows: [string, string][] = [
    ["Approvals", "When Hermes has something for you to approve"],
    ["Mentions", "When a teammate mentions you"],
    ["Daily Brief email", "A copy of your brief at 8:00"],
    ["Deal at risk", "When a deal goes quiet for 14 days"],
    ["Weekly summary", "Pipeline and retainer hours every Monday"],
  ];
  return (
    <>
      <div className="settings-block">
        {rows.map(([k, v]) => (
          <Row key={k} title={k} sub={v}>
            <Toggle
              label={k}
              on={on[k]}
              onChange={(x) => {
                setOn({ ...on, [k]: x });
                say(`${k} ${x ? "on" : "off"}`);
              }}
            />
          </Row>
        ))}
      </div>
      {node}
    </>
  );
}

/* ---------------- General (no Figma screen; same row pattern) ---------------- */

export function General() {
  const { say, node } = useToast();
  const [form, setForm] = useState({ name: "Acme Inc.", url: "acme", currency: "USD ($)", week: "Monday" });
  const [saved, setSaved] = useState(form);
  const blur = (k: keyof typeof form, label: string) => () => {
    if (form[k] === saved[k]) return;
    if (!form[k].trim()) return setForm({ ...form, [k]: saved[k] });
    setSaved(form);
    say(`${label} saved`);
  };
  return (
    <>
      <div className="grid-2">
        <label className="field">
          <span className="label-sm">Workspace name</span>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} onBlur={blur("name", "Workspace name")} />
        </label>
        <label className="field">
          <span className="label-sm">Workspace URL</span>
          <span className="input-prefix">
            <span>hermes.app/</span>
            <input className="input" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value.replace(/[^a-z0-9-]/gi, "").toLowerCase() })} onBlur={blur("url", "Workspace URL")} />
          </span>
        </label>
        <label className="field">
          <span className="label-sm">Currency</span>
          <select className="select" value={form.currency} onChange={(e) => (setForm({ ...form, currency: e.target.value }), setSaved({ ...saved, currency: e.target.value }), say("Currency saved"))}>
            {["USD ($)", "GBP (£)", "EUR (€)", "NGN (₦)"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label-sm">Week starts on</span>
          <select className="select" value={form.week} onChange={(e) => (setForm({ ...form, week: e.target.value }), setSaved({ ...saved, week: e.target.value }), say("Saved"))}>
            {["Monday", "Sunday"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      {node}
    </>
  );
}

/* ---------------- S02 Members ---------------- */

type Member = { name: string; email: string; role: string; status: string; tone?: "danger" | "muted" };
const ROLES = ["Owner", "Admin", "Member"];

export function Members() {
  const { say, node } = useToast();
  const [q, setQ] = useState("");
  const [inviting, setInviting] = useState(false);
  const [people, setPeople] = useState<Member[]>([
    { name: "Joseph Ade", email: "joseph@acme.co", role: "Owner", status: "Gmail, Calendar connected" },
    { name: "Karri Saarinen", email: "karri@acme.co", role: "Admin", status: "Gmail, Calendar connected" },
    { name: "Nan Yu", email: "nan@acme.co", role: "Member", status: "Gmail connected" },
    { name: "Noah Okafor", email: "noah@acme.co", role: "Member", status: "Not connected", tone: "danger" },
    { name: "", email: "ada@acme.co", role: "Member", status: "Pending", tone: "muted" },
  ]);
  const shown = people.filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(q.toLowerCase()));
  const owners = people.filter((p) => p.role === "Owner").length;

  return (
    <>
      <div className="row-inline" style={{ gap: 8 }}>
        <label className="search-field" style={{ flex: 1, width: "auto" }}>
          <Icon icon={Search01Icon} color="var(--crm-icon-muted)" />
          <input placeholder="Search members" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search members" />
        </label>
        <button className="btn btn-primary" onClick={() => setInviting(true)}>
          <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> Invite
        </button>
      </div>

      <div className="settings-block">
        {shown.length === 0 && <Row title={<span className="t-secondary">No one matches “{q}”.</span>} />}
        {shown.map((p) => (
          <div key={p.email} className="settings-row">
            <Avatar name={p.name || p.email} size={28} />
            <div className="text">
              <div>{p.name || p.email}</div>
              <div className="sub">{p.status === "Pending" ? "Invite sent 2 days ago" : p.email}</div>
            </div>
            <span className={`member-status ${p.tone ?? ""}`}>{p.status}</span>
            <MemberRole
              p={p}
              lastOwner={p.role === "Owner" && owners === 1}
              onRole={(role) => {
                setPeople(people.map((x) => (x.email === p.email ? { ...x, role } : x)));
                say(`${p.name || p.email} is now ${role === "Admin" ? "an" : "a"} ${role}`);
              }}
              onRemove={() => {
                const before = people;
                setPeople(people.filter((x) => x.email !== p.email));
                say(p.status === "Pending" ? `Invite to ${p.email} cancelled` : `${p.name} removed`, () => setPeople(before));
              }}
              onResend={() => say(`Invite sent again to ${p.email}`)}
            />
          </div>
        ))}
      </div>

      <section>
        <h2>Roles</h2>
        <div className="settings-block">
          <Row title="Owner" sub="Billing, delete workspace, everything an Admin can do." />
          <Row title="Admin" sub="Manage members, connections, agents and workflows." />
          <Row title="Member" sub="Work with accounts, deals and Hermes. Sees all clients unless restricted." />
        </div>
      </section>

      {inviting && (
        <InviteModal
          onClose={() => setInviting(false)}
          existing={people.map((p) => p.email)}
          onInvite={(emails, role) => {
            setPeople([...people, ...emails.map((email) => ({ name: "", email, role, status: "Pending", tone: "muted" as const }))]);
            setInviting(false);
            say(`Invite sent to ${emails.length === 1 ? emails[0] : `${emails.length} people`}`);
          }}
        />
      )}
      {node}
    </>
  );
}

function MemberRole({ p, lastOwner, onRole, onRemove, onResend }: { p: Member; lastOwner: boolean; onRole: (r: string) => void; onRemove: () => void; onResend: () => void }) {
  const pop = usePopover();
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-subtle btn-sm role-btn" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        {p.role} <Icon icon={ArrowDown01Icon} />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 30, right: 0, width: 200 }}>
          <div className="menu-label">Role</div>
          {ROLES.map((r) => (
            <button
              key={r}
              className="menu-item"
              role="menuitem"
              data-active={r === p.role}
              disabled={lastOwner && r !== "Owner"}
              title={lastOwner && r !== "Owner" ? "A workspace needs at least one Owner" : undefined}
              onClick={() => (r !== p.role && onRole(r), pop.setOpen(false))}
            >
              {r}
            </button>
          ))}
          {!lastOwner && (
            <>
              <div className="menu-divider" />
              {p.status === "Pending" && (
                <button className="menu-item" role="menuitem" onClick={() => (onResend(), pop.setOpen(false))}>
                  Resend invite
                </button>
              )}
              <button className="menu-item danger" role="menuitem" onClick={() => (onRemove(), pop.setOpen(false))}>
                {p.status === "Pending" ? "Cancel invite" : "Remove from workspace"}
              </button>
            </>
          )}
        </div>
      )}
    </span>
  );
}

function InviteModal({ onClose, existing, onInvite }: { onClose: () => void; existing: string[]; onInvite: (emails: string[], role: string) => void }) {
  const [text, setText] = useState("");
  const [role, setRole] = useState("Member");
  const emails = useMemo(() => [...new Set(text.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))], [text]);
  const bad = emails.filter((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
  const dupes = emails.filter((e) => existing.includes(e));
  const ok = emails.length > 0 && bad.length === 0 && dupes.length === 0;
  return (
    <Modal
      title="Invite people"
      sub="They’ll get an email to join Acme on Hermes."
      onClose={onClose}
      width={480}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!ok} onClick={() => onInvite(emails, role)}>
            Send {emails.length > 1 ? `${emails.length} invites` : "invite"}
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Email addresses</span>
        <textarea autoFocus className="textarea" rows={3} placeholder="name@acme.co, another@acme.co" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      {bad.length > 0 && <div className="error-line">Check {bad.join(", ")}: that doesn’t look like an email address.</div>}
      {dupes.length > 0 && <div className="error-line">{dupes.join(", ")} is already in the workspace.</div>}
      <label className="field">
        <span className="label-sm">Role</span>
        <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
          {ROLES.filter((r) => r !== "Owner").map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
    </Modal>
  );
}

/* ---------------- S03 Connections ---------------- */

// S03: each connection shows its 24px brand logo (exported from Figma to public/logos/apps).
type Conn = { name: string; logo?: string; sub: string; on: boolean; offSub?: string };
const INITIAL_CONNS: Conn[] = [
  { name: "Gmail", logo: "gmail.svg", sub: "3 of 4 members connected · read, draft, send with approval", on: true },
  { name: "Google Calendar", logo: "google-calendar.svg", sub: "Read events and attendees · create events with approval", on: true },
  { name: "Slack", logo: "slack.svg", sub: "14 client channels · read only", on: true },
  { name: "Notion", logo: "notion.svg", sub: "Acme wiki · read only", on: true },
  { name: "Google Drive", logo: "google-drive.svg", sub: "Clients folder · read only", on: true },
  { name: "Xero", logo: "xero.png", sub: "Invoices · read, draft with approval", offSub: "Invoices · not connected", on: false },
  { name: "Harvest", logo: "harvest.svg", sub: "Time tracking · read only", offSub: "Time tracking · needed for overage alerts", on: false },
];

export function Connections() {
  const { say, node } = useToast();
  const params = useSearchParams();
  const asked = params.get("connect");
  const [conns, setConns] = useState(() =>
    asked && !INITIAL_CONNS.some((c) => c.name.toLowerCase() === asked.toLowerCase())
      ? [...INITIAL_CONNS, { name: asked, sub: "Accounts and contacts · read only", offSub: "Import accounts and contacts", on: false }]
      : INITIAL_CONNS,
  );
  const [domains, setDomains] = useState(["gmail.com", "family.co"]);
  const [labels, setLabels] = useState(["Personal", "HR", "Legal"]);
  const [editing, setEditing] = useState<"domains" | "labels" | null>(null);

  const set = (name: string, on: boolean) => {
    setConns(conns.map((c) => (c.name === name ? { ...c, on } : c)));
    say(on ? `${name} connected. Hermes is reading it now.` : `${name} disconnected`, on ? undefined : () => set(name, true));
  };

  return (
    <>
      {asked && conns.some((c) => c.name.toLowerCase() === asked.toLowerCase() && !c.on) && (
        <div className="hermes-brief" style={{ marginTop: 0 }}>
          <HermesLogo />
          <span style={{ flex: 1 }}>Connect {asked} and Hermes will bring your accounts and contacts in from it.</span>
        </div>
      )}
      <div className="settings-block">
        {conns.map((c) => (
          <div key={c.name} className={`settings-row ${asked && c.name.toLowerCase() === asked.toLowerCase() ? "flash" : ""}`}>
            <span className="conn-icon">
              {c.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/logos/apps/${c.logo}`} alt="" width={24} height={24} />
              ) : (
                <Icon icon={Plug01Icon} size={16} />
              )}
            </span>
            <div className="text">
              <div>{c.name}</div>
              <div className="sub">{c.on ? c.sub : (c.offSub ?? c.sub)}</div>
            </div>
            {c.on ? (
              <>
                <Tag hue="green">Connected</Tag>
                <ManageMenu name={c.name} onSync={() => say(`Syncing ${c.name}…`)} onDisconnect={() => set(c.name, false)} />
              </>
            ) : (
              <button className="btn btn-secondary" onClick={() => set(c.name, true)}>
                Connect
              </button>
            )}
          </div>
        ))}
      </div>

      <section>
        <h2>Privacy</h2>
        <div className="settings-block">
          <ChipRow
            title="Excluded domains"
            sub="Hermes ignores email to and from these."
            items={domains}
            chips
            editing={editing === "domains"}
            onEdit={() => setEditing(editing === "domains" ? null : "domains")}
            placeholder="Add a domain, then Enter"
            onChange={(v) => (setDomains(v), say("Excluded domains saved"))}
          />
          <ChipRow
            title="Excluded labels"
            items={labels}
            editing={editing === "labels"}
            onEdit={() => setEditing(editing === "labels" ? null : "labels")}
            placeholder="Add a Gmail label, then Enter"
            onChange={(v) => (setLabels(v), say("Excluded labels saved"))}
          />
        </div>
      </section>
      {node}
    </>
  );
}

function ManageMenu({ name, onSync, onDisconnect }: { name: string; onSync: () => void; onDisconnect: () => void }) {
  const pop = usePopover();
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="btn btn-subtle" aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        Manage
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 34, right: 0, width: 190 }}>
          <button className="menu-item" role="menuitem" onClick={() => (onSync(), pop.setOpen(false))}>
            Sync now
          </button>
          <div className="menu-divider" />
          <button className="menu-item danger" role="menuitem" onClick={() => (onDisconnect(), pop.setOpen(false))}>
            Disconnect {name}
          </button>
        </div>
      )}
    </span>
  );
}

function ChipRow({
  title,
  sub,
  items,
  chips,
  editing,
  onEdit,
  placeholder,
  onChange,
}: {
  title: string;
  sub?: string;
  items: string[];
  chips?: boolean;
  editing: boolean;
  onEdit: () => void;
  placeholder: string;
  onChange: (v: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <>
      <Row title={title} sub={sub ?? items.join(", ")}>
        {chips && !editing && (
          <span className="row-inline" style={{ gap: 6 }}>
            {items.map((d) => (
              <Tag key={d} hue="teal">
                {d}
              </Tag>
            ))}
          </span>
        )}
        <button className="btn btn-subtle" onClick={onEdit}>
          <Icon icon="edit" /> {editing ? "Done" : "Edit"}
        </button>
      </Row>
      {editing && (
        <div className="settings-row column">
          <div className="row-inline" style={{ gap: 6, flexWrap: "wrap" }}>
            {items.map((d) => (
              <span key={d} className="edit-chip">
                {d}
                <button aria-label={`Remove ${d}`} onClick={() => onChange(items.filter((x) => x !== d))}>
                  <Icon icon={Cancel01Icon} size={12} />
                </button>
              </span>
            ))}
          </div>
          <input
            autoFocus
            className="input"
            placeholder={placeholder}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              const v = draft.trim().replace(/^@/, "");
              if (e.key === "Enter" && v && !items.includes(v)) {
                onChange([...items, v]);
                setDraft("");
              }
            }}
          />
        </div>
      )}
    </>
  );
}

/* ---------------- S04 Hermes and permissions ---------------- */

const ASK_RULES = ["Sends anything with a price or invoice", "Emails a new contact for the first time", "Changes a deal stage to Won or Lost", "Books or moves a meeting"];
const NEVER_RULES = ["Promise new scope, discounts or deadlines", "Share one client’s information with another client", "Delete records or emails"];
const LOG = [
  { when: "Today 09:12", what: "Drafted a follow-up to Joseph at Apple", src: "Gmail thread “Security documentation”" },
  { when: "Today 08:40", what: "Logged a meeting: EMEA rollout review", src: "Google Calendar" },
  { when: "Yesterday 17:05", what: "Moved Docs redesign to Negotiation (you approved)", src: "Gmail · Stripe SOW" },
  { when: "Yesterday 11:30", what: "Updated Notion’s client plan", src: "Slack #notion-acme" },
];

export function HermesPermissions() {
  const { say, node } = useToast();
  const [level, setLevel] = useState("Draft for approval");
  const [ask, setAsk] = useState<Record<string, boolean>>({ [ASK_RULES[0]]: true, [ASK_RULES[1]]: true, [ASK_RULES[2]]: true, [ASK_RULES[3]]: false });
  const [log, setLog] = useState(false);
  return (
    <>
      <section>
        <h2>Default level</h2>
        <div className="segmented level-switch" role="radiogroup" aria-label="Default level">
          {["Read and suggest", "Draft for approval", "Act on routine work"].map((l) => (
            <button
              key={l}
              role="radio"
              aria-checked={level === l}
              onClick={() => {
                setLevel(l);
                say(`Hermes will ${l === "Read and suggest" ? "only read and suggest" : l === "Draft for approval" ? "draft for your approval" : "act on routine work"}`);
              }}
            >
              {l}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>Always ask me before Hermes</h2>
        <div className="settings-block">
          {ASK_RULES.map((k) => (
            <Row key={k} title={k}>
              <Toggle
                label={k}
                on={ask[k]}
                onChange={(v) => {
                  setAsk({ ...ask, [k]: v });
                  say(v ? `Hermes will ask before it ${k.toLowerCase().replace(/^(\w+)s /, "$1s ")}` : "Saved");
                }}
              />
            </Row>
          ))}
        </div>
      </section>
      <section>
        <h2>Never</h2>
        <div className="settings-block">
          {NEVER_RULES.map((r) => (
            <div key={r} className="settings-row">
              <span className="never-tile">
                <Icon icon={Cancel01Icon} color="var(--crm-tag-rose-fg)" size={12} />
              </span>
              <div className="text">{r}</div>
            </div>
          ))}
        </div>
      </section>
      <div className="hermes-brief log-banner">
        <HermesLogo />
        <span style={{ flex: 1 }}>Every action Hermes takes is logged with its source. See the activity log.</span>
        <button className="btn btn-subtle" onClick={() => setLog(true)}>
          Activity log
        </button>
      </div>
      {log && (
        <Modal title="Activity log" sub="What Hermes did, and the source it used." onClose={() => setLog(false)} width={560}>
          <div className="settings-block">
            {LOG.map((l) => (
              <Row key={l.when} title={l.what} sub={`${l.when} · ${l.src}`} />
            ))}
          </div>
        </Modal>
      )}
      {node}
    </>
  );
}

/* ---------------- S05 Billing ---------------- */

const PLANS = [
  { name: "Solo", price: 19, sub: "1 seat · 2,000 Hermes actions" },
  { name: "Studio", price: 49, sub: "Up to 10 seats · 20,000 Hermes actions" },
  { name: "Agency", price: 89, sub: "Unlimited seats · 100,000 Hermes actions" },
];
const INVOICES = [
  { date: "1 Dec 2026", amount: "$245.00" },
  { date: "1 Nov 2026", amount: "$245.00" },
  { date: "1 Oct 2026", amount: "$196.00" },
];

/** A one-page PDF receipt, written by hand so "PDF" downloads a real PDF. */
function receiptPdf(lines: string[]) {
  const text = lines.map((l, i) => `BT /F1 ${i === 0 ? 16 : 11} Tf 56 ${780 - i * 22} Td (${l.replace(/[()\\]/g, "\\$&")}) Tj ET`).join("\n");
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([out], { type: "application/pdf" });
}

export function Billing() {
  const { say, node } = useToast();
  const [plan, setPlan] = useState("Studio");
  const [choosing, setChoosing] = useState(false);
  const [card, setCard] = useState<Card>({ brand: "Mastercard", last4: "4242", exp: "08/28" });
  const [backup, setBackup] = useState<Card | null>(null);
  const [cardModal, setCardModal] = useState<"main" | "backup" | null>(null);
  const [balance, setBalance] = useState(0);
  const [buying, setBuying] = useState(false);
  const [topUp, setTopUp] = useState(false);
  const p = PLANS.find((x) => x.name === plan)!;

  const pdf = (inv: (typeof INVOICES)[number]) => {
    const url = URL.createObjectURL(receiptPdf([`Acme Inc. · Hermes invoice`, `Date: ${inv.date}`, `Plan: Studio · 5 seats`, `Amount: ${inv.amount}`, `Status: Paid`]));
    const a = document.createElement("a");
    a.href = url;
    a.download = `hermes-invoice-${inv.date.replace(/ /g, "-").toLowerCase()}.pdf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <div className="settings-block plan-card">
        <div className="text">
          <div className="row-inline" style={{ gap: 8 }}>
            <span>{plan} plan</span>
            <Tag hue="green">Active</Tag>
          </div>
          <div className="sub">${p.price} per seat a month · 5 seats · renews 1 Jan 2027</div>
        </div>
        <button className="btn btn-secondary" onClick={() => setChoosing(true)}>
          Change plan
        </button>
      </div>

      <section>
        <h2>This month</h2>
        <div className="usage-grid">
          <Usage label="Hermes actions" value="8,420 of 20,000" pct={42} sub="Resets 1 Jan" />
          <Usage label="Seats" value="5 of 5" pct={100} sub="Add seats to invite more" full />
          <Usage label="Connected mailboxes" value="3 of 5" pct={60} sub="Included" />
        </div>
      </section>

      <section>
        <h2>Extra Hermes actions</h2>
        <div className="settings-block">
          <Row title={`Balance: ${balance.toLocaleString("en-GB")} actions`} sub="Used only after your plan’s 20,000 actions run out. Your spend limit still applies.">
            <button className="btn btn-secondary" onClick={() => setBuying(true)}>
              Buy actions
            </button>
          </Row>
          <Row title="Auto top-up" sub="Buy 5,000 more actions when fewer than 500 are left">
            <Toggle
              label="Auto top-up"
              on={topUp}
              onChange={(v) => {
                setTopUp(v);
                say(v ? "Auto top-up is on" : "Auto top-up is off");
              }}
            />
          </Row>
        </div>
      </section>

      <section>
        <h2>Invoices</h2>
        <div className="settings-block">
          {INVOICES.map((inv) => (
            <Row key={inv.date} title={inv.date} sub="Studio · 5 seats">
              <span className="invoice-amt">{inv.amount}</span>
              <Tag hue="green">Paid</Tag>
              <button className="btn-link" onClick={() => pdf(inv)} aria-label={`Download invoice for ${inv.date} as PDF`}>
                Download PDF
              </button>
            </Row>
          ))}
        </div>
      </section>

      <div className="payment">
        <div className="settings-block">
          <div className="settings-row">
            <CardLogo brand={card.brand} />
            <div className="text">
              <div>Payment method</div>
              <div className="sub">{`${card.brand} ending ${card.last4} · expires ${card.exp}`}</div>
            </div>
            <button className="btn btn-subtle" onClick={() => setCardModal("main")}>
              Update
            </button>
          </div>
          {backup && (
            <div className="settings-row">
              <CardLogo brand={backup.brand} />
              <div className="text">
                <div>Backup card</div>
                <div className="sub">{`${backup.brand} ending ${backup.last4} · expires ${backup.exp}`}</div>
              </div>
              <button
                className="btn btn-subtle"
                onClick={() => {
                  const before = backup;
                  setBackup(null);
                  say("Backup card removed", () => setBackup(before));
                }}
              >
                Remove
              </button>
            </div>
          )}
        </div>
        {!backup && (
          <button className="btn-link" onClick={() => setCardModal("backup")}>
            <Icon icon={Add01Icon} size={16} color="var(--crm-text-accent)" /> Add a backup card
          </button>
        )}
      </div>

      {choosing && (
        <Modal title="Change plan" onClose={() => setChoosing(false)} width={520}>
          <div className="plan-options" role="radiogroup" aria-label="Plan">
            {PLANS.map((x) => (
              <button
                key={x.name}
                role="radio"
                aria-checked={x.name === plan}
                className="theme-option"
                onClick={() => {
                  if (x.name !== plan) say(`Switched to ${x.name}. The new price starts on your next invoice.`);
                  setPlan(x.name);
                  setChoosing(false);
                }}
              >
                <span className="t-label">{x.name}</span>
                <span style={{ fontSize: 18, fontWeight: 600 }}>${x.price}</span>
                <span className="t-secondary t-caption">per seat a month</span>
                <span className="t-secondary t-caption">{x.sub}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {buying && (
        <Modal title="Buy Hermes actions" sub="Charged to your payment method now. Extra actions never expire." onClose={() => setBuying(false)} width={520}>
          <div className="plan-options" role="radiogroup" aria-label="Pack">
            {PACKS.map((x) => (
              <button
                key={x.n}
                role="radio"
                aria-checked={false}
                className="theme-option"
                onClick={() => {
                  setBalance(balance + x.n);
                  setBuying(false);
                  say(`${x.n.toLocaleString("en-GB")} actions added for $${x.price}`, () => setBalance(balance));
                }}
              >
                <span className="t-label">{x.n.toLocaleString("en-GB")} actions</span>
                <span style={{ fontSize: 18, fontWeight: 600 }}>${x.price}</span>
                <span className="t-secondary t-caption">{x.sub}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {cardModal && (
        <CardModal
          title={cardModal === "main" ? "Update payment method" : "Add a backup card"}
          sub={cardModal === "main" ? "Charged on the 1st of each month." : "Used only if your main card is declined."}
          onClose={() => setCardModal(null)}
          onSave={(c) => {
            if (cardModal === "main") setCard(c);
            else setBackup(c);
            setCardModal(null);
            say(`${c.brand} ending ${c.last4} saved`);
          }}
        />
      )}
      {node}
    </>
  );
}

type Card = { brand: string; last4: string; exp: string };
const PACKS = [
  { n: 5000, price: 25, sub: "About a week of busy use" },
  { n: 20000, price: 90, sub: "Saves 10%" },
  { n: 50000, price: 200, sub: "Saves 20%" },
];

/** The 40×24 card mark: Figma's Mastercard logo, or a card icon for other brands. */
function CardLogo({ brand }: { brand: string }) {
  return (
    <span className="card-logo">
      {brand === "Mastercard" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/logos/apps/mastercard.svg" alt="Mastercard" width={39.111} height={24} />
      ) : (
        <Icon icon={CreditCardIcon} size={20} />
      )}
    </span>
  );
}

// S05 meters: the fill carries Figma's "Thin diagonal lines" shader (white, 40%, 45°, every 5px).
const STRIPES = [{ setup: stripes.setup, render: stripes.render, manifest: stripes.manifest, params: { thickness: 1, angle: 45, spacing: 5, lineOpacity: 0.4000000059604645, lineColor: { r: 1, g: 1, b: 1, a: 1 } } }];

function Usage({ label, value, pct, sub, full }: { label: string; value: string; pct: number; sub: string; full?: boolean }) {
  return (
    <div className="usage">
      <span className="usage-label">{label}</span>
      <span className="usage-value">{value}</span>
      <span className="usage-bar" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <span className="usage-fill" style={{ width: `${pct}%` }}>
          <ShaderEffect className="usage-shader" shaders={STRIPES}>
            <i className={full ? "full" : undefined} />
          </ShaderEffect>
        </span>
      </span>
      <span className="usage-sub">{sub}</span>
    </div>
  );
}

function CardModal({ title, sub, onClose, onSave }: { title: string; sub: string; onClose: () => void; onSave: (c: Card) => void }) {
  const [num, setNum] = useState("");
  const [exp, setExp] = useState("");
  const digits = num.replace(/\D/g, "");
  const brand = digits.startsWith("4") ? "Visa" : /^5[1-5]/.test(digits) ? "Mastercard" : /^3[47]/.test(digits) ? "Amex" : "Card";
  const ok = digits.length >= 12 && /^(0[1-9]|1[0-2])\/\d\d$/.test(exp);
  return (
    <Modal
      title={title}
      sub={sub}
      onClose={onClose}
      width={440}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!ok} onClick={() => onSave({ brand, last4: digits.slice(-4), exp })}>
            Save card
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Card number</span>
        <input autoFocus className="input" inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234" value={num} onChange={(e) => setNum(e.target.value.replace(/[^\d ]/g, "").slice(0, 23))} />
      </label>
      <label className="field">
        <span className="label-sm">Expiry</span>
        <input
          className="input"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          value={exp}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(0, 4);
            setExp(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
          }}
        />
      </label>
    </Modal>
  );
}
