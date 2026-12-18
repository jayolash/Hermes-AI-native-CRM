import { Sidebar } from "@/components/Sidebar";
import { CommandMenu } from "@/components/CommandMenu";
import { AccountsProvider } from "@/lib/store/accounts";

// Every signed-in screen shares this shell: side nav on the left, the main
// panel (radius 10, inset 10px) on the right. "(app)" is a route group: the
// brackets keep it out of the URL. AccountsProvider keeps the account list
// in memory so changes on one screen show on the others.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AccountsProvider>
      <div className="shell">
        <Sidebar />
        <main className="main-panel">{children}</main>
      </div>
      <CommandMenu />
    </AccountsProvider>
  );
}
