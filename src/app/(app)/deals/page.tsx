import type { Metadata } from "next";
import { DealsBoard } from "./DealsBoard";

export const metadata: Metadata = { title: "Deals · Hermes" };

export default function DealsPage() {
  return <DealsBoard />;
}
