"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useMessages } from "#messages";

const UserNameContext = createContext("");

/** The signed-in user's name (`userDisplayName`), from the app shell's layout. */
export function UserNameProvider({ name, children }: { name: string; children: ReactNode }) {
  return <UserNameContext value={name}>{children}</UserNameContext>;
}

/** Empty when the session has no name to show. */
export const useUserName = () => useContext(UserNameContext);

/** "EZ" for El Zavier: the first letters of the first two words. */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((word) => [...word][0].toUpperCase()).join("");
}

export const UserName = () => <>{useUserName()}</>;

export const UserInitials = () => <>{initials(useUserName())}</>;

export const SignedInAs = () => <>{useMessages().settings.signedInAs(useUserName())}</>;
