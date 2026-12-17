import type { Metadata } from "next";
import { HermesChat } from "./HermesChat";

export const metadata: Metadata = { title: "Hermes" };

export default function HermesPage() {
  return <HermesChat />;
}
