import type { Metadata } from "next";
import { Knowledge } from "./Knowledge";

export const metadata: Metadata = { title: "Knowledge · Hermes" };

export default function KnowledgePage() {
  return <Knowledge />;
}
