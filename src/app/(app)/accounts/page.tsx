import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountsFromLink } from "@/components/FromLink";
import { AccountsView } from "./AccountsView";

export const metadata: Metadata = { title: "Accounts · Hermes" };

// ?open=<id> opens a record and ?new opens the "new" form (used by the ⌘K menu).
export default function AccountsPage() {
  return (
    <Suspense fallback={<AccountsView />}>
      <AccountsFromLink />
    </Suspense>
  );
}
