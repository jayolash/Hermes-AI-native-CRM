import type { Metadata } from "next";
import {
  Add01Icon,
  ArrangeByLettersAZIcon,
  ArrowDown01Icon,
  Database01Icon,
  Download01Icon,
  FilterHorizontalIcon,
  LeftToRightListBulletIcon,
} from "@hugeicons/core-free-icons";
import { AskHermesButton, Breadcrumb, Icon } from "@/components/ui";
import { AccountsTable } from "./AccountsTable";

export const metadata: Metadata = { title: "Accounts · Hermes" };

// List page pattern (design.md 6.11): three header bars, then the table.
export default function AccountsPage() {
  return (
    <>
      <div className="header-bar">
        <Breadcrumb current="Accounts" />
        <AskHermesButton />
      </div>
      <div className="header-bar">
        <div className="header-group">
          <button className="btn btn-secondary">
            <Icon icon={Database01Icon} /> All Accounts <Icon icon={ArrowDown01Icon} />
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
            <Icon icon={Add01Icon} color="var(--crm-icon-on-inverse)" /> New Account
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
      <AccountsTable />
    </>
  );
}
