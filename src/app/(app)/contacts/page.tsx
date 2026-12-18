import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactsFromLink } from "@/components/FromLink";
import { ContactsTable } from "./ContactsTable";

export const metadata: Metadata = { title: "Contacts · Hermes" };

// ?open=<id> opens a record and ?new opens the "new" form (used by the ⌘K menu).
export default function ContactsPage() {
  return (
    <Suspense fallback={<ContactsTable />}>
      <ContactsFromLink />
    </Suspense>
  );
}
