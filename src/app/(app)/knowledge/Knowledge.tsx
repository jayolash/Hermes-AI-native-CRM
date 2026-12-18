"use client";

/*
 * Knowledge (B03): the agency profile Hermes writes from, and the sources it reads.
 * - Edit opens the four profile fields in place.
 * - Connect a source goes to Settings → Connections; Upload adds a file,
 *   which syncs for a moment and then reads "Synced".
 * - Each source's ⋯ menu: Sync now, Mark as reviewed (when it needs review), Remove.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Add01Icon, Attachment01Icon, Delete02Icon, MoreHorizontalIcon, PaintBrush01Icon, RefreshIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon, Tag, type Hue } from "@/components/ui";
import { usePopover } from "@/components/Overlay";
import { Toast } from "@/components/Toast";

type Status = "Synced" | "Syncing" | "Needs review";
type Kind = "folder" | "pdf" | "docx" | "slack" | "link";
type Source = { id: string; kind: Kind; name: string; sub: string; status: Status };

const STATUS_HUE: Record<Status, Hue> = { Synced: "green", Syncing: "amber", "Needs review": "rose" };
const ICON_SRC: Record<Kind, string> = {
  folder: "/files/folder.svg",
  pdf: "/files/pdf.svg",
  docx: "/files/docx.svg",
  slack: "/logos/apps/slack.svg",
  link: "/files/link.svg",
};

const initialSources: Source[] = [
  { id: "s1", kind: "folder", name: "Notion · Acme wiki", sub: "46 pages · proposals, process, pricing", status: "Synced" },
  { id: "s2", kind: "folder", name: "Google Drive · Clients", sub: "212 files · SOWs, briefs, decks", status: "Synced" },
  { id: "s3", kind: "pdf", name: "Rate card 2026.pdf", sub: "Uploaded by Joseph", status: "Synced" },
  { id: "s4", kind: "pdf", name: "Tone of voice guide.pdf", sub: "Uploaded by Karri", status: "Synced" },
  { id: "s5", kind: "slack", name: "Slack · #client-* channels", sub: "14 channels", status: "Syncing" },
  { id: "s6", kind: "link", name: "acme.co", sub: "Website · 18 pages", status: "Synced" },
  { id: "s7", kind: "docx", name: "MSA template.docx", sub: "Uploaded by Joseph", status: "Needs review" },
];

const PROFILE_FIELDS = [
  { key: "services", label: "Services" },
  { key: "rates", label: "Rates" },
  { key: "tone", label: "Tone" },
  { key: "terms", label: "Payment terms" },
] as const;
type Profile = Record<(typeof PROFILE_FIELDS)[number]["key"], string>;
const initialProfile: Profile = {
  services: "Brand, web design, product design, motion",
  rates: "$150/h · retainers from $8k/month",
  tone: "Warm, direct, no jargon",
  terms: "Net 15 · overage billed monthly",
};

const kindFor = (file: string): Kind => (/\.pdf$/i.test(file) ? "pdf" : /\.docx?$/i.test(file) ? "docx" : "pdf");

export function Knowledge() {
  const [sources, setSources] = useState(initialSources);
  const [profile, setProfile] = useState(initialProfile);
  const [draft, setDraft] = useState<Profile | null>(null);
  const [synced, setSynced] = useState("4 min ago");
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const fileInput = useRef<HTMLInputElement>(null);

  // Anything syncing finishes a moment later, like a real sync would.
  const syncing = sources.some((s) => s.status === "Syncing");
  useEffect(() => {
    if (!syncing) return;
    const t = setTimeout(() => {
      setSources((all) => all.map((s) => (s.status === "Syncing" ? { ...s, status: "Synced" } : s)));
      setSynced("just now");
    }, 2500);
    return () => clearTimeout(t);
  }, [syncing]);

  const update = (id: string, patch: Partial<Source>) => setSources((all) => all.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const remove = (id: string) => {
    const before = sources;
    const s = sources.find((x) => x.id === id)!;
    setSources(sources.filter((x) => x.id !== id));
    setToast({ message: `Removed ${s.name}. Hermes won’t use it any more`, undo: () => setSources(before) });
  };

  return (
    <div className="page-scroll">
      <div className="wfl-head">
        <div className="text">
          <h1>Knowledge</h1>
          <p>What Hermes knows about your agency. It uses this in every draft and answer.</p>
        </div>
        <Link className="btn btn-secondary" href="/settings/connections">
          <Icon icon={Add01Icon} /> Connect a source
        </Link>
        <button className="btn btn-primary" onClick={() => fileInput.current?.click()}>
          <Icon icon={Attachment01Icon} color="var(--crm-icon-on-inverse)" /> Upload
        </button>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.txt,.md"
          hidden
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = "";
            if (!files.length) return;
            const before = sources;
            const added = files.map((f, i): Source => ({ id: `u${sources.length + i}-${f.name}`, kind: kindFor(f.name), name: f.name, sub: "Uploaded by Joseph", status: "Syncing" }));
            setSources([...sources, ...added]);
            setToast({ message: files.length === 1 ? `Uploaded ${files[0].name}` : `Uploaded ${files.length} files`, undo: () => setSources(before) });
          }}
        />
      </div>

      <div className="kn-body">
        <section className="kn-profile">
          <div className="kn-profile-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/files/folder.svg" width={20} height={20} alt="" />
            <span className="name">Agency profile</span>
            <span style={{ flex: 1 }} />
            {draft ? (
              <>
                <button className="btn btn-secondary" onClick={() => setDraft(null)}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    const before = profile;
                    setProfile(draft);
                    setDraft(null);
                    setToast({ message: "Agency profile saved", undo: () => setProfile(before) });
                  }}
                >
                  Save
                </button>
              </>
            ) : (
              <button className="btn btn-subtle" onClick={() => setDraft(profile)}>
                <Icon icon={PaintBrush01Icon} /> Edit
              </button>
            )}
          </div>
          <div className="kn-profile-fields">
            {PROFILE_FIELDS.map((f) => (
              <div key={f.key} className="kn-field">
                <span className="k">{f.label}</span>
                {draft ? (
                  <input className="input" aria-label={f.label} value={draft[f.key]} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
                ) : (
                  <span className="v">{profile[f.key]}</span>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="section-header">
          <h2>Sources</h2>
          <span className="count">{sources.length}</span>
          <span className="meta">Last synced {synced}</span>
        </div>

        <div className="kn-list">
          {sources.map((s) => (
            <div key={s.id} className="kn-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ICON_SRC[s.kind]} width={20} height={20} alt="" />
              <div className="text">
                <span className="title">{s.name}</span>
                <span className="sub">{s.sub}</span>
              </div>
              <Tag hue={STATUS_HUE[s.status]}>{s.status}</Tag>
              <SourceMenu
                source={s}
                onSync={() => update(s.id, { status: "Syncing" })}
                onReviewed={() => {
                  update(s.id, { status: "Synced" });
                  setToast({ message: `${s.name} reviewed. Hermes can use it now`, undo: () => update(s.id, { status: "Needs review" }) });
                }}
                onRemove={() => remove(s.id)}
              />
            </div>
          ))}
          {sources.length === 0 && <p className="kn-empty">No sources yet. Connect a tool or upload a file.</p>}
        </div>
      </div>

      {toast && <Toast message={toast.message} onUndo={toast.undo} onClose={closeToast} />}
    </div>
  );
}

function SourceMenu({ source, onSync, onReviewed, onRemove }: { source: Source; onSync: () => void; onReviewed: () => void; onRemove: () => void }) {
  const pop = usePopover();
  const run = (f: () => void) => () => {
    f();
    pop.setOpen(false);
  };
  return (
    <span className="pop-anchor" {...pop.anchor}>
      <button className="icon-btn icon-btn-xs" aria-label={`More for ${source.name}`} aria-expanded={pop.open} onClick={() => pop.setOpen(!pop.open)}>
        <Icon icon={MoreHorizontalIcon} color="var(--crm-icon-muted)" />
      </button>
      {pop.open && (
        <div className="menu" role="menu" style={{ top: 22, right: 0, width: 200 }}>
          <button className="menu-item" role="menuitem" disabled={source.status === "Syncing"} onClick={run(onSync)}>
            <Icon icon={RefreshIcon} /> Sync now
          </button>
          {source.status === "Needs review" && (
            <button className="menu-item" role="menuitem" onClick={run(onReviewed)}>
              <Icon icon={Tick02Icon} /> Mark as reviewed
            </button>
          )}
          <div className="menu-divider" />
          <button className="menu-item danger" role="menuitem" onClick={run(onRemove)}>
            <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Remove
          </button>
        </div>
      )}
    </span>
  );
}
