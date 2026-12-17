"use client";

/*
 * Onboarding (O01-O06). Full page on bg/app, no side nav.
 * The form is on the left; on the right a live preview of the product fills
 * in as the person types and connects things (design.md 14.9). Anything
 * not known yet is drawn as a skeleton bar. The last step lands on the
 * day-one Daily Brief (O07).
 */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckmarkCircle02Icon,
  Mail01Icon,
  Setting07Icon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import { CompanyLogo, HermesLogo, Icon, Tag, WorkspaceLogo, Avatar } from "@/components/ui";
import { Sidebar } from "@/components/Sidebar";
import { accounts } from "@/lib/data/accounts";

type Source = { id: string; name: string; sub: string; colour: string; letter: string };
const sources: Source[] = [
  { id: "gmail", name: "Gmail", sub: "joseph@acme.co · 2 years of email", colour: "#EA4335", letter: "M" },
  { id: "gcal", name: "Google Calendar", sub: "Meetings, attendees and notes", colour: "#1A73E8", letter: "31" },
  { id: "slack", name: "Slack", sub: "Shared client channels", colour: "#4A154B", letter: "#" },
  { id: "drive", name: "Notion or Google Drive", sub: "Proposals, SOWs and briefs", colour: "#111111", letter: "N" },
];

const sizes = ["Just me", "2–10", "11–50", "51–200"];
const workTypes = ["Brand", "Web and product", "Content", "Performance", "PR", "Video"];
const modes = [
  { id: "suggest", title: "Suggest only", body: "Hermes points things out. You do everything yourself." },
  { id: "draft", title: "Draft for approval", body: "Hermes drafts emails, invoices and updates. Nothing goes out until you approve.", recommended: true },
  { id: "auto", title: "Act on routine work", body: "Hermes logs, files and updates records on its own; still asks before anything leaves." },
];
type Role = "Owner" | "Admin" | "Member";

export function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0); // 0 = sign up, 1..5 = numbered steps
  const [workspace, setWorkspace] = useState("");
  const [size, setSize] = useState<string | null>(null);
  const [types, setTypes] = useState<Set<string>>(new Set());
  const [connected, setConnected] = useState<Record<string, "connected" | "connecting">>({ gmail: "connected", gcal: "connected" });
  const [mode, setMode] = useState("draft");
  const [learned, setLearned] = useState(0);
  const [invites, setInvites] = useState<{ email: string; role: Role }[]>([
    { email: "ada@acme.co", role: "Admin" },
  ]);
  const [inviteEmail, setInviteEmail] = useState("");

  const slug = workspace.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Step 4 "Hermes is learning": tick progress up while the person waits.
  useEffect(() => {
    if (step !== 4 || learned >= 100) return;
    const t = setTimeout(() => setLearned((l) => Math.min(100, l + 7)), 180);
    return () => clearTimeout(t);
  }, [step, learned]);

  const connect = (id: string) => {
    setConnected((c) => ({ ...c, [id]: "connecting" }));
    setTimeout(() => setConnected((c) => ({ ...c, [id]: "connected" })), 1200);
  };

  const next = () => setStep((s) => s + 1);
  const back = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div className="onb">
      <div className="onb-top">
        <HermesLogo size={22} />
        {step > 0 && (
          <div className="onb-progress" aria-label={`Step ${step} of 5`}>
            <span style={{ marginRight: 6 }}>Step {step} of 5</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`seg ${n <= step ? "done" : ""}`} />
            ))}
          </div>
        )}
      </div>
      <div className="onb-body">
        <div className="onb-form">
          <div className="onb-col">
            {step === 0 && (
              <>
                <div>
                  <h1>The CRM that does the busywork</h1>
                  <p className="lede">Hermes reads your inbox and calendar, keeps every client up to date and drafts the follow-ups. You approve.</p>
                </div>
                <button className="btn btn-secondary btn-md btn-block" onClick={next}>
                  <span className="company-logo" style={{ width: 16, height: 16, background: "#fff", color: "#4285F4", fontSize: 12, boxShadow: "none" }}>G</span>
                  Continue with Google
                </button>
                <button className="btn btn-secondary btn-md btn-block" onClick={next}>
                  <span className="company-logo" style={{ width: 16, height: 16, background: "#F25022", fontSize: 10 }}>M</span>
                  Continue with Microsoft
                </button>
                <div className="divider-text">or</div>
                <label className="field">
                  <span className="label">Work email</span>
                  <input className="input" type="email" placeholder="you@agency.com" autoComplete="email" />
                </label>
                <button className="btn btn-primary btn-md btn-block" onClick={next}>
                  Continue with email
                </button>
                <p className="t-caption t-tertiary" style={{ lineHeight: 1.5 }}>
                  By continuing you agree to the Terms and Privacy Policy. This is a demo: nothing is sent anywhere.
                </p>
              </>
            )}

            {step === 1 && (
              <>
                <div>
                  <h1>Create your workspace</h1>
                  <p className="lede">This is where your team, clients and Hermes live.</p>
                </div>
                <label className="field">
                  <span className="label">Agency name</span>
                  <input className="input" value={workspace} onChange={(e) => setWorkspace(e.target.value)} placeholder="Acme Studio" autoFocus />
                </label>
                <label className="field">
                  <span className="label">Workspace URL</span>
                  <div className="input" style={{ display: "flex" }}>
                    <span className="t-secondary">hermes.app/</span>
                    <span>{slug || <span className="t-tertiary">acme-studio</span>}</span>
                  </div>
                </label>
                <div className="field">
                  <span className="label">Team size</span>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {sizes.map((s) => (
                      <button key={s} className="choice-chip" aria-pressed={size === s} onClick={() => setSize(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="field">
                  <span className="label">What kind of work do you do?</span>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {workTypes.map((t) => (
                      <button
                        key={t}
                        className="choice-chip"
                        aria-pressed={types.has(t)}
                        onClick={() =>
                          setTypes((s) => {
                            const n = new Set(s);
                            if (n.has(t)) n.delete(t);
                            else n.add(t);
                            return n;
                          })
                        }
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <Nav onBack={back} onNext={next} nextDisabled={!workspace.trim()} />
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <h1>Connect where your client work happens</h1>
                  <p className="lede">
                    Hermes builds your accounts, contacts and deal history from these. Nothing is sent from your accounts without your approval.
                  </p>
                </div>
                <div className="source-list">
                  {sources.map((s) => (
                    <div key={s.id} className="source-row">
                      <span className="company-logo" style={{ width: 24, height: 24, background: s.colour, fontSize: 11, borderRadius: 6 }}>
                        {s.letter}
                      </span>
                      <div className="text">
                        <div style={{ color: "var(--crm-text-heading)" }}>{s.name}</div>
                        <div className="sub truncate">{s.sub}</div>
                      </div>
                      {connected[s.id] === "connected" ? (
                        <span style={{ display: "inline-flex", gap: 6, alignItems: "center", color: "var(--crm-tag-green-fg)" }}>
                          <Icon icon={CheckmarkCircle02Icon} color="var(--crm-tag-green-fg)" /> Connected
                        </span>
                      ) : connected[s.id] === "connecting" ? (
                        <span className="t-secondary" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                          <span className="loader" /> Connecting…
                        </span>
                      ) : (
                        <button className="btn btn-secondary" onClick={() => connect(s.id)}>
                          Connect
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <p className="t-caption t-secondary" style={{ display: "flex", gap: 8, lineHeight: 1.5 }}>
                  <Icon icon={Setting07Icon} color="var(--crm-icon-muted)" />
                  Personal email is filtered out automatically. You can exclude any domain or label in Settings.
                </p>
                <Nav onBack={back} onNext={next} onSkip={next} />
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <h1>What can Hermes do on its own?</h1>
                  <p className="lede">You can change this any time, per agent, in Settings.</p>
                </div>
                <div role="radiogroup" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {modes.map((m) => (
                    <button key={m.id} className="radio-card" role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)}>
                      <span className="radio-dot" />
                      <span style={{ flex: 1 }}>
                        <span style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 500, color: "var(--crm-text-heading)" }}>
                          {m.title} {m.recommended && <Tag hue="blue">Recommended</Tag>}
                        </span>
                        <span className="t-secondary" style={{ display: "block", marginTop: 2 }}>
                          {m.body}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
                <Nav onBack={back} onNext={next} />
              </>
            )}

            {step === 4 && (
              <>
                <div>
                  <h1>Hermes is learning your agency</h1>
                  <p className="lede">This takes a minute or two. You can keep going; it finishes in the background.</p>
                </div>
                <div className="progress-bar" aria-label="Progress" role="progressbar" aria-valuenow={learned}>
                  <span style={{ width: `${learned}%` }} />
                </div>
                <div className="stepper">
                  {[
                    { at: 20, label: "Reading email", meta: "4,812 threads from 2 years" },
                    { at: 45, label: "Finding clients", meta: "12 accounts, 31 contacts" },
                    { at: 70, label: "Matching meetings", meta: "86 meetings linked to accounts" },
                    { at: 100, label: "Building client plans", meta: "Goals and open tasks per account" },
                  ].map((s, i, all) => {
                    const prevAt = i === 0 ? 0 : all[i - 1].at;
                    const state = learned >= s.at ? "done" : learned >= prevAt ? "running" : "pending";
                    return (
                      <div key={s.label} className={`step ${state}`}>
                        {state === "done" ? (
                          <Icon icon={CheckmarkCircle02Icon} size={16} color="var(--crm-tag-green-fg)" />
                        ) : (
                          <span className="loader" style={state === "pending" ? { animation: "none" } : undefined} />
                        )}
                        <div>
                          <div className="label">{s.label}</div>
                          <div className="meta">{state === "pending" ? "Waiting" : s.meta}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <Nav onBack={back} onNext={next} />
              </>
            )}

            {step === 5 && (
              <>
                <div>
                  <h1>Invite your team</h1>
                  <p className="lede">Hermes works best when everyone’s client work is in one place.</p>
                </div>
                <form
                  style={{ display: "flex", gap: 8 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!inviteEmail.includes("@")) return;
                    setInvites((i) => [...i, { email: inviteEmail, role: "Member" }]);
                    setInviteEmail("");
                  }}
                >
                  <input className="input" type="email" placeholder="name@agency.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
                  <button className="btn btn-secondary btn-md" type="submit">
                    <Icon icon={UserAdd01Icon} /> Add
                  </button>
                </form>
                <div className="source-list">
                  <div className="source-row">
                    <Avatar name="Joseph Maiwada" size={24} />
                    <div className="text">joseph@acme.co (you)</div>
                    <span className="t-secondary">Owner</span>
                  </div>
                  {invites.map((inv, idx) => (
                    <div key={inv.email} className="source-row">
                      <Avatar name={inv.email} size={24} />
                      <div className="text truncate">{inv.email}</div>
                      <select
                        className="select"
                        style={{ width: 110, minHeight: 30, padding: "4px 8px" }}
                        value={inv.role}
                        aria-label={`Role for ${inv.email}`}
                        onChange={(e) => setInvites((all) => all.map((x, j) => (j === idx ? { ...x, role: e.target.value as Role } : x)))}
                      >
                        <option>Admin</option>
                        <option>Member</option>
                      </select>
                    </div>
                  ))}
                </div>
                <div className="onb-actions">
                  <button className="btn btn-ghost btn-md" onClick={back}>
                    Back
                  </button>
                  <span style={{ flex: 1 }} />
                  <button className="btn btn-primary btn-md" onClick={() => router.push("/daily-brief/day-one")}>
                    Go to my workspace
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="onb-preview" aria-hidden>
          <Preview step={step} workspace={workspace} slug={slug} size={size} types={types} connected={connected} learned={learned} invites={invites.length} mode={mode} />
        </div>
      </div>
    </div>
  );
}

function Nav({ onBack, onNext, onSkip, nextDisabled }: { onBack: () => void; onNext: () => void; onSkip?: () => void; nextDisabled?: boolean }) {
  return (
    <div className="onb-actions">
      <button className="btn btn-ghost btn-md" onClick={onBack}>
        Back
      </button>
      <span style={{ flex: 1 }} />
      {onSkip && (
        <button className="btn btn-ghost btn-md" onClick={onSkip}>
          Skip for now
        </button>
      )}
      <button className="btn btn-primary btn-md" onClick={onNext} disabled={nextDisabled}>
        Continue
      </button>
    </div>
  );
}

/** The live product preview on the right. */
function Preview({
  step,
  workspace,
  slug,
  size,
  types,
  connected,
  learned,
  invites,
  mode,
}: {
  step: number;
  workspace: string;
  slug: string;
  size: string | null;
  types: Set<string>;
  connected: Record<string, string>;
  learned: number;
  invites: number;
  mode: string;
}) {
  const visibleAccounts = step < 2 ? 0 : step === 2 ? Object.values(connected).filter((c) => c === "connected").length : step === 4 ? Math.round((learned / 100) * 8) : 8;
  return (
    <div className="mini">
      <div style={{ width: 230, padding: "20px 16px", display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <WorkspaceLogo />
          {workspace ? <span className="t-label" style={{ color: "var(--crm-text-heading)" }}>{workspace}</span> : <span className="skel" style={{ width: 90 }} />}
        </div>
        {step >= 1 && (
          <div className="t-caption t-tertiary" style={{ lineHeight: 1.5 }}>
            {slug ? `hermes.app/${slug}` : <span className="skel" style={{ width: 120 }} />}
            {size && <div>{size} people</div>}
          </div>
        )}
        {step === 0 ? (
          Array.from({ length: 9 }, (_, i) => <span key={i} className="skel" style={{ width: 80 + ((i * 37) % 70) }} />)
        ) : (
          <div style={{ pointerEvents: "none", marginLeft: -16, marginRight: -16 }}>
            <SidebarPreview />
          </div>
        )}
      </div>
      <div className="mini-main">
        <div className="header-bar">
          <span className="breadcrumb-current">{step === 3 ? "Daily Brief" : step >= 2 ? "Accounts" : "Welcome"}</span>
          {types.size > 0 && (
            <span style={{ display: "flex", gap: 4 }}>
              {[...types].slice(0, 3).map((t) => (
                <Tag key={t} hue="grey">
                  {t}
                </Tag>
              ))}
            </span>
          )}
        </div>
        {step === 3 ? (
          <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="section-header">
              <h2>Needs your approval</h2>
            </div>
            <div className="approval-row" style={{ borderBottom: 0 }}>
              <Icon icon={Mail01Icon} />
              <div className="text">
                <div className="title">Reply to Nan Yu · Notion</div>
                <div className="sub">{mode === "suggest" ? "Hermes suggests replying today." : "Draft ready: confirms the 18 Dec launch."}</div>
              </div>
              {mode !== "suggest" && <button className="btn btn-primary">Approve</button>}
            </div>
          </div>
        ) : (
          <table className="data-table" style={{ height: "auto" }}>
            <thead>
              <tr>
                <th style={{ width: 170 }}>Account</th>
                <th style={{ width: 160 }}>Category</th>
                <th style={{ width: 160 }}>Primary Contact</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 8 }, (_, i) => {
                const a = accounts[i];
                const known = i < visibleAccounts;
                return (
                  <tr key={i}>
                    <td>
                      {known ? (
                        <span className="cell-account" style={{ gap: 8 }}>
                          <CompanyLogo name={a.name} colour={a.logo} /> {a.name}
                        </span>
                      ) : (
                        <span className="skel" style={{ width: 70 + ((i * 23) % 40) }} />
                      )}
                    </td>
                    <td>{known ? <Tag hue="grey">{a.category}</Tag> : <span className="skel" style={{ width: 80, height: 14 }} />}</td>
                    <td>
                      {known ? (
                        <span className="cell-account" style={{ gap: 6 }}>
                          <Avatar name={a.contact} /> {a.contact}
                        </span>
                      ) : (
                        <span className="skel" style={{ width: 90 }} />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {step === 4 && learned < 100 && (
          <div style={{ padding: 16, display: "flex", gap: 8, alignItems: "center" }} className="t-secondary">
            <span className="loader" /> Reading email…
          </div>
        )}
        {step === 5 && (
          <div style={{ padding: 16, display: "flex", gap: 6, alignItems: "center" }} className="t-secondary">
            {Array.from({ length: invites + 1 }, (_, i) => (
              <Avatar key={i} name={["Joseph Maiwada", "Ada Nwosu", "Sam Lee", "Kemi Ola", "Tom Hart"][i % 5]} size={22} />
            ))}
            <span className="t-caption">{invites + 1} people in this workspace</span>
          </div>
        )}
      </div>
    </div>
  );
}

function SidebarPreview() {
  // The real side nav, shrunk to fit and made inert.
  return (
    <div inert style={{ transform: "scale(0.92)", transformOrigin: "top left", width: 250 }}>
      <Sidebar />
    </div>
  );
}
