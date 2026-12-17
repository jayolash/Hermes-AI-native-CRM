import type { Metadata } from "next";
import { WorkflowsList } from "./WorkflowsList";

export const metadata: Metadata = { title: "Workflows · Hermes" };

// B05: each workflow reads as one sentence of step chips, with an on/off toggle.
export default function WorkflowsPage() {
  return <WorkflowsList />;
}
