"use client";

/*
 * Accounts list (screens 01-03): the data table, row hover with checkbox
 * and "..." menu, multi-select with a bulk action bar.
 */
import { useEffect, useRef, useState } from "react";
import {
  Add01Icon,
  Copy01Icon,
  Delete02Icon,
  Mail01Icon,
  MoreHorizontalIcon,
  ArrowExpand01Icon,
  LinkSquare02Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { accounts, categoryHue, money } from "@/lib/data/accounts";
import { CompanyLogo, HermesLogo, Icon, PersonPill, Tag } from "@/components/ui";

export function AccountsTable() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the row menu on any outside click or Escape.
  useEffect(() => {
    if (!menuFor) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuFor(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuFor(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuFor]);

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allSelected = selected.size === accounts.length;
  const totalRevenue = accounts.reduce((sum, a) => sum + a.revenue, 0);
  const totalFunding = accounts.reduce((sum, a) => sum + a.funding, 0);

  return (
    <div className={`table-wrap ${selected.size ? "table-selecting" : ""}`}>
      <table className="data-table">
        <thead>
          <tr>
            <th style={{ width: 200 }}>
              <div className="cell-account">
                <input
                  type="checkbox"
                  className="checkbox row-check"
                  aria-label="Select all accounts"
                  checked={allSelected}
                  onChange={() => setSelected(allSelected ? new Set() : new Set(accounts.map((a) => a.id)))}
                />
                <span style={{ flex: 1 }}>Account</span>
                <Icon icon={Add01Icon} color="var(--crm-icon-muted)" />
              </div>
            </th>
            <th style={{ width: 180 }}>Category</th>
            <th style={{ width: 250 }}>Description</th>
            <th style={{ width: 150 }}>Domain</th>
            <th style={{ width: 120 }}>Headcount</th>
            <th className="num" style={{ width: 130 }}>Annual Revenue</th>
            <th className="num" style={{ width: 160 }}>Last Funding / Year</th>
            <th style={{ width: 200 }}>Primary Contact</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((a) => (
            <tr key={a.id} className={selected.has(a.id) ? "selected" : undefined}>
              <td style={{ overflow: "visible" }}>
                <div className="cell-account">
                  <input
                    type="checkbox"
                    className="checkbox row-check"
                    aria-label={`Select ${a.name}`}
                    checked={selected.has(a.id)}
                    onChange={() => toggle(a.id)}
                  />
                  <span className="name">
                    <CompanyLogo name={a.name} colour={a.logo} />
                    <span className="truncate">{a.name}</span>
                  </span>
                  <span style={{ position: "relative" }}>
                    <button
                      className="icon-btn icon-btn-sm row-check"
                      aria-label={`More actions for ${a.name}`}
                      onClick={() => setMenuFor(menuFor === a.id ? null : a.id)}
                    >
                      <Icon icon={MoreHorizontalIcon} />
                    </button>
                    {menuFor === a.id && <RowMenu ref={menuRef} name={a.name} onClose={() => setMenuFor(null)} />}
                  </span>
                </div>
              </td>
              <td>
                <Tag hue={categoryHue[a.category]}>{a.category}</Tag>
              </td>
              <td className="truncate">{a.description}</td>
              <td>
                <a className="link" href={`https://${a.domain}`} target="_blank" rel="noreferrer">
                  {a.domain}
                </a>
              </td>
              <td>{a.headcount}</td>
              <td className="num">{money(a.revenue)}</td>
              <td className="num">
                <span className="cell-money">
                  <Tag hue="green">{money(a.funding)}</Tag>
                  {a.fundingYear}
                </span>
              </td>
              <td>
                <PersonPill name={a.contact} />
              </td>
            </tr>
          ))}
          {/* Fills the remaining height so the column lines reach the footer */}
          <tr className="spacer-row" aria-hidden>
            {Array.from({ length: 8 }, (_, i) => (
              <td key={i} />
            ))}
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td className="num">{accounts.length} Accounts</td>
            <td />
            <td />
            <td />
            <td />
            <td className="num">{money(totalRevenue)}</td>
            <td className="num">{money(totalFunding)}</td>
            <td />
          </tr>
        </tfoot>
      </table>

      {selected.size > 0 && (
        <div className="bulk-bar" role="toolbar" aria-label="Bulk actions">
          <span className="t-label">{selected.size} selected</span>
          <button className="btn btn-secondary">
            <Icon icon={Mail01Icon} /> Email
          </button>
          <button className="btn btn-subtle">
            <HermesLogo /> Ask Hermes
          </button>
          <button className="btn btn-secondary" style={{ color: "var(--crm-text-danger)" }}>
            <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete
          </button>
          <button className="icon-btn" aria-label="Clear selection" onClick={() => setSelected(new Set())}>
            <Icon icon={Cancel01Icon} />
          </button>
        </div>
      )}
    </div>
  );
}

function RowMenu({ ref, name, onClose }: { ref: React.Ref<HTMLDivElement>; name: string; onClose: () => void }) {
  const items = [
    { label: "Open", icon: LinkSquare02Icon },
    { label: "Open in full page", icon: ArrowExpand01Icon },
    { label: "Email", icon: Mail01Icon },
    { label: "Copy link", icon: Copy01Icon },
  ];
  return (
    <div ref={ref} className="menu" role="menu" aria-label={`Actions for ${name}`} style={{ top: 26, left: 0 }}>
      {items.map((i) => (
        <button key={i.label} className="menu-item" role="menuitem" onClick={onClose}>
          <Icon icon={i.icon} /> {i.label}
        </button>
      ))}
      <button className="menu-item" role="menuitem" onClick={onClose}>
        <HermesLogo size={14} /> Ask Hermes
      </button>
      <div className="menu-divider" />
      <button className="menu-item danger" role="menuitem" onClick={onClose}>
        <Icon icon={Delete02Icon} color="var(--crm-text-danger)" /> Delete
      </button>
    </div>
  );
}
