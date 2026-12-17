import { Suspense } from "react";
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

// The id is read inside Suspense so every workflow link shares one prefetched shell.
export default function WorkflowPage({ params }: PageProps<"/workflows/[id]">) {
  return (
    <Suspense>
      <Workflow params={params} />
    </Suspense>
  );
}

async function Workflow({ params }: { params: PageProps<"/workflows/[id]">["params"] }) {
  const { id } = await params;
  const workflow = workflows.find((w) => w.id === id);
  if (!workflow) notFound();
  return <WorkflowEditor workflow={workflow} />;
}
