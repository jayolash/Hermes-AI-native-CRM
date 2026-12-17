"use client";

/*
 * Dialogs on the Accounts page: New account (07-08), Import (16-17),
 * Delete confirmation (20) and Merge duplicate.
 */
import { useRef, useState } from "react";
import {
  Alert02Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Attachment01Icon,
  CloudUploadIcon,
  Download01Icon,
  Globe02Icon,
} from "@hugeicons/core-free-icons";
import { Avatar, CompanyLogo, HermesLogo, Icon, Tag } from "@/components/ui";
import { Modal } from "@/components/Overlay";
import { categories, categoryHue, currentUser, statuses, type Account, type Status } from "@/lib/data/accounts";
import { OWNERS } from "./AccountParts";

/* ---------------- New account ---------------- */

// What Hermes "finds" for a domain. Unknown domains still get a name.
const LOOKUP: Record<string, Partial<Account> & { blurb: string; people: { name: string; why: string }[] }> = {
  "linear.app": {
    name: "Linear",
    tile: "#5E6AD2",
    category: "Task Management",
    headcount: "100–500",
    revenue: 100e6,
    funding: 82e6,
    fundingYear: "2025",
    description: "Project and issue tracking for software teams.",
    blurb: "Project and issue tracking for software teams · San Francisco",
    people: [
      { name: "Karri Saarinen", why: "CEO · emailed you 4 times" },
      { name: "Nan Yu", why: "Head of Product · met on 2 Dec" },
    ],
  },
  "vercel.com": {
    name: "Vercel",
    tile: "#000000",
    category: "Product",
    headcount: "500–1,000",
    revenue: 200e6,
    funding: 250e6,
    fundingYear: "2024",
    description: "Frontend cloud for building and deploying web apps.",
    blurb: "Frontend cloud for web apps · San Francisco",
    people: [{ name: "Lee Robinson", why: "VP Product · emailed you twice" }],
  },
};

function cleanDomain(v: string) {
  return v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
}

function moneyIn(s: string) {
  const m = s.replace(/[$,\s]/g, "").match(/^([\d.]+)([kmb])?/i);
  if (!m) return 0;
  const mult = { k: 1e3, m: 1e6, b: 1e9 }[(m[2] ?? "").toLowerCase() as "k" | "m" | "b"] ?? 1;
  return Number(m[1]) * mult;
}

export function NewAccountModal({ onClose, onCreate }: { onClose: () => void; onCreate: (a: Account) => void }) {
  const [domain, setDomain] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<Status>("Prospect");
  const [owner, setOwner] = useState(currentUser);
  const [source, setSource] = useState("");
  const [headcount, setHeadcount] = useState("");
  const [revenue, setRevenue] = useState("");
  const [funding, setFunding] = useState("");
  const [found, setFound] = useState<(typeof LOOKUP)[string] | null>(null);
  const [looking, setLooking] = useState(false);
  const [people, setPeople] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const lookUp = (raw: string) => {
    setDomain(raw);
    clearTimeout(timer.current);
    const d = cleanDomain(raw);
    if (!/\.[a-z]{2,}$/.test(d)) return;
    setLooking(true);
    timer.current = setTimeout(() => {
      setLooking(false);
      const hit = LOOKUP[d];
      if (hit) {
        setFound(hit);
        setName(hit.name!);
        setCategory(hit.category!);
        setHeadcount(hit.headcount!);
        setRevenue(`$${Math.round(hit.revenue! / 1e6)}M`);
        setFunding(`$${Math.round(hit.funding! / 1e6)}M · ${hit.fundingYear}`);
        setSource("Hermes · from email");
        setPeople(hit.people.map((p) => p.name));
      } else if (!name) {
        const base = d.split(".")[0];
        setName(base.charAt(0).toUpperCase() + base.slice(1));
      }
    }, 700);
  };

  const undo = () => {
    setFound(null);
    setName("");
    setCategory("");
    setHeadcount("");
    setRevenue("");
    setFunding("");
    setSource("");
    setPeople([]);
  };

  const create = () => {
    const d = cleanDomain(domain) || `${name.toLowerCase().replace(/\s+/g, "")}.com`;
    const [fAmount, fYear] = funding.split("·").map((s) => s.trim());
    onCreate({
      id: `${d.replace(/\W/g, "-")}-${Date.now().toString(36)}`,
      name: name.trim(),
      tile: found?.tile ?? "#5E6AD2",
      category: category || "Product",
      description: found?.description ?? "New account.",
      domain: d,
      headcount: headcount || "Unknown",
      revenue: moneyIn(revenue),
      funding: moneyIn(fAmount ?? ""),
      fundingYear: fYear ?? "",
      contact: people[0] ?? owner,
      owner,
      status,
      lastTouchDays: 0,
      lastTouch: "Just now · Account created",
      created: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    });
  };

  return (
    <Modal
      title="New account"
      sub="Start with the company’s website. Hermes will look it up and fill in the rest."
      onClose={onClose}
      width={560}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!name.trim()} onClick={create}>
            Create account
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Website or domain</span>
        <span className="input-icon">
          <Icon icon={Globe02Icon} color="var(--crm-icon-muted)" />
          <input autoFocus className="input" placeholder="acme.com" value={domain} onChange={(e) => lookUp(e.target.value)} />
          {looking && <span className="t-secondary looking">Looking it up…</span>}
        </span>
      </label>

      {found ? (
        <>
          <div className="hermes-note">
            <HermesLogo size={16} />
            <span style={{ flex: 1 }}>Hermes found {found.name} and filled 7 fields. Check them before saving.</span>
            <button className="link-btn" onClick={undo}>
              Undo
            </button>
          </div>
          <div className="found-head">
            <CompanyLogo name={found.name!} colour={found.tile} size={40} />
            <div>
              <div className="t-label" style={{ fontSize: 16 }}>
                {found.name}
              </div>
              <div className="t-secondary">{found.blurb}</div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="or-rule">
            <span>or fill in manually</span>
          </div>
          <label className="field">
            <span className="label-sm">Account name</span>
            <input className="input" placeholder="e.g. Acme Inc." value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </>
      )}

      <div className="grid-2">
        <Select label="Category" value={category} onChange={setCategory} placeholder="Select category" options={categories} tag />
        <Select label="Status" value={status} onChange={(v) => setStatus(v as Status)} options={statuses} tag />
        {found && (
          <>
            <label className="field">
              <span className="label-sm">Headcount</span>
              <input className="input" value={headcount} onChange={(e) => setHeadcount(e.target.value)} />
            </label>
            <label className="field">
              <span className="label-sm">Annual revenue</span>
              <input className="input" value={revenue} onChange={(e) => setRevenue(e.target.value)} />
            </label>
          </>
        )}
        <Select label="Owner" value={owner} onChange={setOwner} options={OWNERS} person />
        {found ? (
          <label className="field">
            <span className="label-sm">Last funding</span>
            <input className="input" value={funding} onChange={(e) => setFunding(e.target.value)} />
          </label>
        ) : (
          <Select label="Source" value={source} onChange={setSource} placeholder="Select source" options={["Referral", "Inbound", "Outbound", "Event", "Hermes · from email"]} />
        )}
      </div>

      {found && found.people.length > 0 && (
        <div className="inbox-people">
          <div className="row-between">
            <span className="t-label">
              Also add {found.people.length} {found.people.length === 1 ? "person" : "people"} from your inbox
            </span>
            <HermesLogo size={14} />
          </div>
          {found.people.map((p) => (
            <label key={p.name} className="check-line">
              <input
                type="checkbox"
                className="checkbox"
                checked={people.includes(p.name)}
                onChange={() => setPeople((l) => (l.includes(p.name) ? l.filter((x) => x !== p.name) : [...l, p.name]))}
              />
              <span>{p.name}</span>
              <span className="t-secondary">{p.why}</span>
            </label>
          ))}
        </div>
      )}
    </Modal>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  placeholder,
  tag,
  person,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  tag?: boolean;
  person?: boolean;
}) {
  const hue = label === "Status" ? (value === "Prospect" ? "amber" : "green") : categoryHue[value];
  return (
    <label className="field">
      <span className="label-sm">{label}</span>
      <span className="select-wrap">
        <span className="select-face" aria-hidden>
          {value ? (
            tag ? (
              <Tag hue={hue ?? "grey"}>{value}</Tag>
            ) : person ? (
              <span className="person-pill">
                <Avatar name={value} /> {value}
              </span>
            ) : (
              value
            )
          ) : (
            <span className="placeholder">{placeholder}</span>
          )}
          <Icon icon={ArrowDown01Icon} />
        </span>
        <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}

/* ---------------- Import ---------------- */

const FIELDS = ["Account name", "Domain", "Category", "Headcount", "Annual revenue", "Owner", "Description", "Primary contact"] as const;
type FieldName = (typeof FIELDS)[number] | "";

const GUESS: Record<string, FieldName> = {
  company: "Account name",
  name: "Account name",
  account: "Account name",
  "account name": "Account name",
  website: "Domain",
  domain: "Domain",
  industry: "Category",
  category: "Category",
  employees: "Headcount",
  headcount: "Headcount",
  arr: "Annual revenue",
  revenue: "Annual revenue",
  "annual revenue": "Annual revenue",
  "account manager": "Owner",
  owner: "Owner",
  description: "Description",
  contact: "Primary contact",
  "primary contact": "Primary contact",
};

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

export function download(filename: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const TEMPLATE = "Company,Website,Industry,Employees,ARR,Account manager,Description\nLinear,linear.app,Task Management,100–500,$100M,Joseph Maiwada,Project and issue tracking\n";

const INBOX_FINDS = [
  { Company: "Linear", Website: "linear.app", Industry: "Task Management", Employees: "100–500", ARR: "$100M", "Account manager": "Joseph Maiwada" },
  { Company: "Vercel", Website: "vercel.com", Industry: "Product", Employees: "500–1,000", ARR: "$200M", "Account manager": "Ada Nwosu" },
  { Company: "Loom", Website: "loom.com", Industry: "Communication", Employees: "100–500", ARR: "$120M", "Account manager": "Joseph Maiwada" },
];

export function ImportModal({
  existing,
  onClose,
  onImport,
  onConnect,
}: {
  existing: Account[];
  onClose: () => void;
  onImport: (list: Account[], merged: number) => void;
  onConnect: (tool: string) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [file, setFile] = useState<{ name: string; header: string[]; rows: string[][] } | null>(null);
  const [map, setMap] = useState<FieldName[]>([]);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);

  const load = (name: string, header: string[], rows: string[][]) => {
    setFile({ name, header, rows });
    setMap(header.map((h) => GUESS[h.trim().toLowerCase()] ?? ""));
    setError("");
    setStep(2);
  };

  const read = async (f: File) => {
    if (!/\.csv$/i.test(f.name)) {
      setError("Excel files need saving as CSV first (File → Save as → CSV).");
      return;
    }
    const rows = parseCsv(await f.text());
    if (rows.length < 2) {
      setError("That file has no rows under the header.");
      return;
    }
    load(f.name, rows[0], rows.slice(1));
  };

  const colOf = (f: FieldName) => map.indexOf(f);
  const cell = (r: string[], f: FieldName) => (colOf(f) >= 0 ? (r[colOf(f)] ?? "").trim() : "");
  const domains = new Set(existing.map((a) => a.domain));
  const parsed: Account[] = (file?.rows ?? [])
    .filter((r) => cell(r, "Account name"))
    .map((r, i) => {
      const name = cell(r, "Account name");
      const domain = cell(r, "Domain").replace(/^https?:\/\//, "").replace(/^www\./, "") || `${name.toLowerCase().replace(/\W/g, "")}.com`;
      const cat = cell(r, "Category");
      return {
        id: `imp-${domain.replace(/\W/g, "-")}-${i}`,
        name,
        tile: "#5E6AD2",
        category: categories.find((c) => c.toLowerCase() === cat.toLowerCase()) ?? (cat || "Product"),
        description: cell(r, "Description") || "Imported account.",
        domain,
        headcount: cell(r, "Headcount") || "Unknown",
        revenue: moneyIn(cell(r, "Annual revenue")),
        funding: 0,
        fundingYear: "",
        contact: cell(r, "Primary contact") || cell(r, "Owner") || currentUser,
        owner: OWNERS.includes(cell(r, "Owner")) ? cell(r, "Owner") : currentUser,
        status: "Prospect" as Status,
        lastTouchDays: 0,
        lastTouch: "Just now · Imported",
        created: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
      };
    });
  const fresh = parsed.filter((a) => !domains.has(a.domain));
  const dupes = parsed.length - fresh.length;
  const matched = map.filter(Boolean).length;
  const steps = ["Upload", "Map columns", "Review"];

  return (
    <Modal
      title="Import accounts"
      onClose={onClose}
      width={step === 1 ? 600 : 640}
      footer={
        step === 1 ? (
          <>
            <button className="btn btn-secondary" onClick={() => download("accounts-template.csv", TEMPLATE)}>
              <Icon icon={Download01Icon} /> Download template
            </button>
            <span style={{ flex: 1 }} />
            <button className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary" disabled>
              Continue
            </button>
          </>
        ) : step === 2 ? (
          <>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>
              Back
            </button>
            <span style={{ flex: 1 }} />
            <button className="btn btn-primary" disabled={colOf("Account name") < 0 || parsed.length === 0} onClick={() => setStep(3)}>
              Review {parsed.length} account{parsed.length === 1 ? "" : "s"}
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-secondary" onClick={() => setStep(2)}>
              Back
            </button>
            <span style={{ flex: 1 }} />
            <button className="btn btn-primary" disabled={fresh.length === 0} onClick={() => onImport(fresh, dupes)}>
              Import {fresh.length} account{fresh.length === 1 ? "" : "s"}
            </button>
          </>
        )
      }
    >
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s} className={i + 1 === step ? "on" : i + 1 < step ? "done" : ""}>
            <span className="n">{i + 1}</span> {s}
          </li>
        ))}
      </ol>

      {step === 1 && (
        <>
          <label
            className={`dropzone ${drag ? "drag" : ""}`}
            onDragOver={(e) => (e.preventDefault(), setDrag(true))}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              const f = e.dataTransfer.files[0];
              if (f) read(f);
            }}
          >
            <Icon icon={CloudUploadIcon} size={20} />
            <span className="t-label">Drop a CSV or Excel file here</span>
            <span className="t-secondary" style={{ fontSize: 12 }}>
              or click to browse · up to 10,000 rows
            </span>
            <input type="file" accept=".csv,.xlsx,.xls" hidden onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
          </label>
          {error && (
            <div className="error-line">
              <Icon icon={Alert02Icon} color="var(--crm-text-danger)" /> {error}
            </div>
          )}
          <div className="or-rule">
            <span>or bring them from another tool</span>
          </div>
          <div className="tool-row">
            {["Google Sheets", "HubSpot", "Pipedrive", "Notion"].map((t) => (
              <button key={t} className="btn btn-secondary" onClick={() => onConnect(t)}>
                {t}
              </button>
            ))}
          </div>
          <div className="hermes-note">
            <HermesLogo size={16} />
            <span style={{ flex: 1 }}>Or let Hermes find them: it can scan Gmail and your calendar for companies you already work with.</span>
            <button
              className="link-btn"
              onClick={() =>
                load(
                  "Found in your inbox",
                  Object.keys(INBOX_FINDS[0]),
                  INBOX_FINDS.map((r) => Object.values(r)),
                )
              }
            >
              Scan inbox
            </button>
          </div>
        </>
      )}

      {step === 2 && file && (
        <>
          <div className="file-line">
            <Icon icon={Attachment01Icon} /> <b>{file.name}</b> · {file.rows.length} rows · {file.header.length} columns
          </div>
          <div className="hermes-note">
            <HermesLogo size={16} />
            <span style={{ flex: 1 }}>
              Hermes matched {matched} of {file.header.length} columns.
              {dupes > 0 && ` ${dupes} row${dupes === 1 ? " looks" : "s look"} like accounts you already have and will be merged.`}
            </span>
          </div>
          <div className="map-table">
            <div className="map-head">
              <span>Column in file</span>
              <span />
              <span>Field in Accounts</span>
              <span>Sample</span>
            </div>
            {file.header.map((h, i) => (
              <div key={i} className="map-row">
                <span>{h}</span>
                <Icon icon={ArrowRight01Icon} color="var(--crm-icon-muted)" />
                <span className="select-wrap small">
                  <span className="select-face" aria-hidden>
                    {map[i] ? map[i] : (
                      <span className="t-secondary">
                        <Icon icon={Alert02Icon} /> Choose a field
                      </span>
                    )}
                    <Icon icon={ArrowDown01Icon} />
                  </span>
                  <select aria-label={`Field for ${h}`} value={map[i]} onChange={(e) => setMap((m) => m.map((x, j) => (j === i ? (e.target.value as FieldName) : x === e.target.value ? "" : x)))}>
                    <option value="">Don’t import</option>
                    {FIELDS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </span>
                <span className="t-secondary truncate">{file.rows[0]?.[i]}</span>
              </div>
            ))}
          </div>
          {colOf("Account name") < 0 && <div className="error-line">Pick which column holds the account name.</div>}
        </>
      )}

      {step === 3 && (
        <div className="review">
          <p>
            <b>{fresh.length}</b> new account{fresh.length === 1 ? "" : "s"} will be added
            {dupes > 0 ? `, ${dupes} already in Accounts will be skipped.` : "."}
          </p>
          <div className="review-list">
            {fresh.slice(0, 8).map((a) => (
              <div key={a.id} className="review-line">
                <CompanyLogo name={a.name} colour={a.tile} />
                <span className="t-label">{a.name}</span>
                <span className="t-secondary">{a.domain}</span>
                <span style={{ flex: 1 }} />
                <Tag hue={categoryHue[a.category] ?? "grey"}>{a.category}</Tag>
              </div>
            ))}
            {fresh.length > 8 && <div className="t-secondary">and {fresh.length - 8} more</div>}
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ---------------- Delete and merge ---------------- */

export function DeleteModal({ list, onClose, onConfirm }: { list: Account[]; onClose: () => void; onConfirm: () => void }) {
  const one = list.length === 1;
  return (
    <Modal
      title={one ? `Delete ${list[0].name}?` : `Delete ${list.length} accounts?`}
      onClose={onClose}
      width={420}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            {one ? "Delete account" : `Delete ${list.length} accounts`}
          </button>
        </>
      }
    >
      <p className="t-secondary">
        {one
          ? "This removes the account and unlinks 3 contacts and 2 deals. Emails, meetings and notes stay on those contacts. You can restore it from Trash for 30 days."
          : "This removes the accounts and unlinks their contacts and deals. Emails, meetings and notes stay on those contacts. You can restore them from Trash for 30 days."}
      </p>
    </Modal>
  );
}

export function MergeModal({ a, others, onClose, onMerge }: { a: Account; others: Account[]; onClose: () => void; onMerge: (into: Account) => void }) {
  const [into, setInto] = useState(others[0]?.id ?? "");
  const target = others.find((o) => o.id === into);
  return (
    <Modal
      title={`Merge ${a.name} into another account`}
      sub="Contacts, deals, emails and notes move to the account you keep. This account is then removed."
      onClose={onClose}
      width={460}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!target} onClick={() => target && onMerge(target)}>
            Merge into {target?.name ?? "…"}
          </button>
        </>
      }
    >
      <label className="field">
        <span className="label-sm">Keep this account</span>
        <select className="select" value={into} onChange={(e) => setInto(e.target.value)}>
          {others.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name} · {o.domain}
            </option>
          ))}
        </select>
      </label>
    </Modal>
  );
}
