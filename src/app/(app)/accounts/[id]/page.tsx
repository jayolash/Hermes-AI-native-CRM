import { initialAccounts } from "@/lib/data/accounts";
import { AccountPage } from "./AccountPage";

export function generateStaticParams() {
  return initialAccounts.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: PageProps<"/accounts/[id]">) {
  const { id } = await params;
  return { title: `${initialAccounts.find((a) => a.id === id)?.name ?? "Account"} · Hermes` };
}

// 06 v2: the full account page. Main column plus a right rail with Details and People.
export default async function Page({ params }: PageProps<"/accounts/[id]">) {
  const { id } = await params;
  return <AccountPage id={id} />;
}
