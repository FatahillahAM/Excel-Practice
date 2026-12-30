"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useMessages } from "#messages";
import type { Account } from "@/adapters/supabase/auth";

const AccountContext = createContext<Account>({ name: "", method: "email", owner: false });

/** The signed-in account (`getAccount`), from the app shell's layout. */
export function AccountProvider({ account, children }: { account: Account; children: ReactNode }) {
  return <AccountContext value={account}>{children}</AccountContext>;
}

export const useAccount = () => useContext(AccountContext);

/** Empty when the session has no name to show. */
export const useUserName = () => useAccount().name;

/** "EZ" for El Zavier: the first letters of the first two words. */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((word) => [...word][0].toUpperCase()).join("");
}

export const UserName = () => <>{useUserName()}</>;

export const UserInitials = () => <>{initials(useUserName())}</>;

export const SignedInAs = () => <>{useMessages().settings.signedInAs(useUserName())}</>;

/** "Google account" or "Email account". */
export function AccountMethod() {
  const t = useMessages();
  return <>{useAccount().method === "google" ? t.common.google : t.common.emailAccount}</>;
}
