import { redirect } from "next/navigation";

// The Daily Brief is home (design.md section 7).
export default function Home() {
  redirect("/daily-brief");
}
