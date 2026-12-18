import type { Metadata } from "next";
import { Suspense } from "react";
import { DealsFromLink } from "@/components/FromLink";
import { DealsBoard } from "./DealsBoard";

export const metadata: Metadata = { title: "Deals · Hermes" };

// ?open=<id> opens a record and ?new opens the "new" form (used by the ⌘K menu).
export default function DealsPage() {
  return (
    <Suspense fallback={<DealsBoard />}>
      <DealsFromLink />
    </Suspense>
  );
}
