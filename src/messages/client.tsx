"use client";

import { useContext, type ReactNode } from "react";
import type { Lang } from "@/lib/preferences";
import { messagesIn, type Messages } from ".";
import { LangContext } from "./context";

/** `#messages` outside the server-component layer (see `rsc.ts`): the language comes from the root layout. */
export function useMessages(): Messages {
  return messagesIn(useContext(LangContext));
}

/** Only the language crosses from the server: the texts hold functions. */
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext value={lang}>{children}</LangContext>;
}
