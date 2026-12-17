import type { Metadata } from "next";
import { ContactsTable } from "./ContactsTable";

export const metadata: Metadata = { title: "Contacts · Hermes" };

export default function ContactsPage() {
  return <ContactsTable />;
}
