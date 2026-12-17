import { notFound } from "next/navigation";
import { workflows } from "@/lib/data/workflows";
import { WorkflowEditor } from "./WorkflowEditor";

export function generateStaticParams() {
  return workflows.map((w) => ({ id: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/workflows/[id]">) {
  const { id } = await params;
  return { title: `${workflows.find((w) => w.id === id)?.name ?? "Workflow"} · Hermes` };
}

export default async function WorkflowPage({ params }: PageProps<"/workflows/[id]">) {
  const { id } = await params;
  const workflow = workflows.find((w) => w.id === id);
  if (!workflow) notFound();
  return <WorkflowEditor workflow={workflow} />;
}
