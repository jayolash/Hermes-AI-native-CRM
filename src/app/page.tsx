import { redirect } from "next/navigation";

// The Daily Brief is home (design.md section 7). Until it ships, land on Accounts.
export default function Home() {
  redirect("/accounts");
}
