import { Suspense } from "react";
import type { Metadata } from "next";
import { HermesChat } from "./HermesChat";
import { HermesFromLink } from "./HermesFromLink";

export const metadata: Metadata = { title: "Hermes" };

export default function HermesPage() {
  // useSearchParams() must sit inside Suspense with cacheComponents on.
  return (
    <Suspense fallback={<HermesChat />}>
      <HermesFromLink />
    </Suspense>
  );
}
