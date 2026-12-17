"use client";

/*
 * Accounts store. Keeps the account list in memory for the session, so a
 * new account, an import, a delete or an archive shows up on every screen
 * that reads accounts. A real backend would replace this file only.
 */
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { initialAccounts, type Account } from "@/lib/data/accounts";

type Store = {
  accounts: Account[];
  add: (a: Account, atTop?: boolean) => void;
  addMany: (list: Account[]) => void;
  remove: (ids: string[]) => Account[];
  restore: (list: Account[]) => void;
  update: (id: string, patch: Partial<Account>) => void;
  following: Set<string>;
  toggleFollow: (id: string) => void;
};

const Ctx = createContext<Store | null>(null);

export function AccountsProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [following, setFollowing] = useState<Set<string>>(new Set());

  const add = useCallback((a: Account, atTop = true) => setAccounts((l) => (atTop ? [a, ...l] : [...l, a])), []);
  const addMany = useCallback((list: Account[]) => setAccounts((l) => [...l, ...list]), []);
  const remove = useCallback(
    (ids: string[]) => {
      const gone = accounts.filter((a) => ids.includes(a.id));
      setAccounts((l) => l.filter((a) => !ids.includes(a.id)));
      return gone;
    },
    [accounts],
  );
  const restore = useCallback(
    (list: Account[]) =>
      setAccounts((l) => {
        // Put restored rows back where they were in the original order.
        const order = initialAccounts.map((a) => a.id);
        const merged = [...l, ...list.filter((r) => !l.some((a) => a.id === r.id))];
        return merged.sort((a, b) => {
          const ia = order.indexOf(a.id);
          const ib = order.indexOf(b.id);
          return (ia < 0 ? -1 : ia) - (ib < 0 ? -1 : ib);
        });
      }),
    [],
  );
  const update = useCallback(
    (id: string, patch: Partial<Account>) => setAccounts((l) => l.map((a) => (a.id === id ? { ...a, ...patch } : a))),
    [],
  );
  const toggleFollow = useCallback(
    (id: string) =>
      setFollowing((s) => {
        const n = new Set(s);
        if (n.has(id)) n.delete(id);
        else n.add(id);
        return n;
      }),
    [],
  );

  const value = useMemo(
    () => ({ accounts, add, addMany, remove, restore, update, following, toggleFollow }),
    [accounts, add, addMany, remove, restore, update, following, toggleFollow],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccounts() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useAccounts needs <AccountsProvider>");
  return s;
}
