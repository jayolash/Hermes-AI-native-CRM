"use client";

import { useSearchParams } from "next/navigation";
import { HermesChat } from "./HermesChat";

/** Opens the chat with ?ask=… already asked (used by "Try it" on Skills). */
export function HermesFromLink() {
  const ask = useSearchParams().get("ask") ?? undefined;
  return <HermesChat key={ask ?? ""} initialQuestion={ask} />;
}
