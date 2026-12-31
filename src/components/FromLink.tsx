"use client";

/*
 * Lets a link open a record or a "new" form on a list page, e.g.
 * /deals?open=d5 or /contacts?new. The ⌘K menu and Hermes use these links.
 * useSearchParams has to sit inside <Suspense>, so each page renders
 * <Suspense fallback={<Page />}><FromLink … /></Suspense>.
 */
import { useSearchParams } from "next/navigation";
import { AccountsView } from "@/app/(app)/accounts/AccountsView";
import { ContactsTable } from "@/app/(app)/contacts/ContactsTable";
import { DealsBoard } from "@/app/(app)/deals/DealsBoard";

function useLink() {
  const q = useSearchParams();
  const open = q.get("open") ?? undefined;
  const isNew = q.has("new");
  return { open, isNew, key: `${open ?? ""}${isNew ? "+new" : ""}` };
}

export function DealsFromLink() {
  const l = useLink();
  return <DealsBoard key={l.key} initialOpen={l.open} initialNew={l.isNew} />;
}
export function ContactsFromLink() {
  const l = useLink();
  return <ContactsTable key={l.key} initialOpen={l.open} initialNew={l.isNew} />;
}
export function AccountsFromLink() {
  const l = useLink();
  // ?ids=a,b,c shows just those accounts (Hermes "Open as a view").
  const ids = useSearchParams().get("ids") ?? "";
  return <AccountsView key={l.key + ids} initialOpen={l.open} initialNew={l.isNew} initialIds={ids ? ids.split(",") : undefined} />;
}
