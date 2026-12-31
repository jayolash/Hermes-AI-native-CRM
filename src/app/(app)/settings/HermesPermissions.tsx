"use client";

/*
 * S04 v2 Hermes and permissions, with its two dialogs: S04b Add a rule and
 * S04c Reset to defaults.
 */
import { useState } from "react";
import Link from "next/link";
import { Add01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HermesLogo, Icon, Toggle } from "@/components/ui";
import { Modal } from "@/components/Overlay";
import { ASK_RULES, BUILT_IN_RULES, LEVELS, changesFromDefault, readBack, resetPermissions, setPermissions, tidyRule, usePermissions, type Rule } from "@/lib/store/permissions";
import { Row, useToast } from "./panels";

function NeverRow({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div className="settings-row never-row">
      <span className="never-tile">
        <Icon icon={Cancel01Icon} color="var(--crm-tag-rose-fg)" size={12} />
      </span>
      <div className="text">
        <div>{text}</div>
      </div>
      {children}
    </div>
  );
}

export function HermesPermissions({ title, sub }: { title: string; sub: string }) {
  const { say, node } = useToast();
  const p = usePermissions();
  const [editing, setEditing] = useState<Rule | "new" | null>(null);
  const [resetting, setResetting] = useState(false);
  const changes = changesFromDefault(p);
  // Every change can be taken back from the toast.
  const change = (next: typeof p, message: string) => {
    setPermissions(next);
    say(message, () => setPermissions(p));
  };

  const saveRule = (text: string) => {
    if (editing === "new") {
      const id = `r${Math.max(0, ...p.rules.map((r) => Number(r.id.slice(1)))) + 1}`;
      change({ ...p, rules: [...p.rules, { id, text }] }, "Rule added");
    } else if (editing) change({ ...p, rules: p.rules.map((r) => (r.id === editing.id ? { ...r, text } : r)) }, "Rule saved");
    setEditing(null);
  };

  return (
    <div className="permissions">
      <header className="settings-head with-action">
        <div className="settings-head">
          <h1>{title}</h1>
          <p>{sub}</p>
        </div>
        <button className="btn btn-subtle" onClick={() => (changes.length ? setResetting(true) : say("Hermes is already on the defaults"))}>
          Reset to defaults
        </button>
      </header>
      <section>
        <h2>Default level</h2>
        <div className="segmented level-switch" role="radiogroup" aria-label="Default level">
          {LEVELS.map((l) => (
            <button key={l.name} role="radio" aria-checked={p.level === l.name} onClick={() => setPermissions({ ...p, level: l.name })}>
              {l.name}
            </button>
          ))}
        </div>
        <p className="t-secondary" aria-live="polite">
          {LEVELS.find((l) => l.name === p.level)?.means}
        </p>
      </section>
      <section>
        <h2>Always ask me before Hermes</h2>
        <div className="settings-block">
          {Object.keys(ASK_RULES).map((k) => (
            <Row key={k} title={k}>
              <Toggle label={k} on={p.ask[k]} onChange={(v) => setPermissions({ ...p, ask: { ...p.ask, [k]: v } })} />
            </Row>
          ))}
        </div>
      </section>
      <section>
        <div className="settings-head">
          <h2>Never</h2>
          <p>Hermes always follows these, whatever the level above. Three are built in. The rest are yours to set.</p>
        </div>
        <div className="settings-block">
          {BUILT_IN_RULES.map((r) => (
            <NeverRow key={r} text={r}>
              <span className="never-note">
                <Icon icon="lock" size={12} /> Built in
              </span>
            </NeverRow>
          ))}
          {p.rules.map((r) => (
            <NeverRow key={r.id} text={r.text}>
              <span className="never-note">Added by you</span>
              <button className="btn btn-subtle" aria-label={`Edit rule: ${r.text}`} onClick={() => setEditing(r)}>
                Edit
              </button>
            </NeverRow>
          ))}
        </div>
        <button className="btn-link add-rule" onClick={() => setEditing("new")}>
          <Icon icon={Add01Icon} color="var(--crm-text-accent)" /> Add a rule
        </button>
      </section>
      <div className="hermes-brief log-banner">
        <HermesLogo />
        <span style={{ flex: 1 }}>Every action Hermes takes is logged with its source. See the activity log.</span>
        <Link href="/settings/hermes/activity" className="btn btn-subtle">
          Activity log
        </Link>
      </div>

      {editing && (
        <RuleModal
          rule={editing === "new" ? undefined : editing}
          taken={[...BUILT_IN_RULES, ...p.rules.filter((r) => r !== editing).map((r) => r.text)]}
          onClose={() => setEditing(null)}
          onSave={saveRule}
          onRemove={(rule) => {
            change({ ...p, rules: p.rules.filter((r) => r.id !== rule.id) }, "Rule removed");
            setEditing(null);
          }}
        />
      )}
      {resetting && (
        <Modal
          title="Reset to defaults?"
          className="perm-modal"
          width={440}
          onClose={() => setResetting(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setResetting(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  change(resetPermissions(p), "Back to the defaults");
                  setResetting(false);
                }}
              >
                Reset
              </button>
            </>
          }
        >
          <p className="t-secondary">
            This puts {changes.length} setting{changes.length === 1 ? "" : "s"} back to how Hermes started, for everyone in Acme. Your own “Never” rules stay.
          </p>
          <div className="settings-block">
            {changes.map((c) => (
              <div key={c.title} className="settings-row">
                <div className="text reset-change">
                  <div>{c.title}</div>
                  <div className="t-secondary">
                    {c.from} → {c.to}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Modal>
      )}
      {node}
    </div>
  );
}

function RuleModal({ rule, taken, onClose, onSave, onRemove }: { rule?: Rule; taken: string[]; onClose: () => void; onSave: (text: string) => void; onRemove: (rule: Rule) => void }) {
  const [text, setText] = useState(rule?.text ?? "");
  const tidy = tidyRule(text);
  const exists = taken.some((t) => t.toLowerCase() === tidy.toLowerCase());
  const ok = tidy !== "" && !exists;
  return (
    <Modal
      title={rule ? "Edit rule" : "Add a rule"}
      className="perm-modal"
      width={480}
      onClose={onClose}
      footer={
        <>
          {rule && (
            <button className="btn btn-subtle foot-start" onClick={() => onRemove(rule)}>
              Remove rule
            </button>
          )}
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!ok} onClick={() => onSave(tidy)}>
            {rule ? "Save rule" : "Add rule"}
          </button>
        </>
      }
    >
      <label className="rule-field">
        <span>What should Hermes never do?</span>
        <input autoFocus className="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ok && onSave(tidy)} />
        <span className="hint">{exists ? "Hermes already follows this rule." : "Write it in your own words."}</span>
      </label>
      {ok && (
        <div className="hermes-brief rule-read" aria-live="polite">
          <HermesLogo />
          <span>{readBack(text)}</span>
        </div>
      )}
    </Modal>
  );
}
