import { Sidebar } from "@/components/Sidebar";

// Every signed-in screen shares this shell: side nav on the left, the main
// panel (radius 10, inset 10px) on the right. "(app)" is a route group: the
// brackets keep it out of the URL.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <Sidebar />
      <main className="main-panel">{children}</main>
    </div>
  );
}
