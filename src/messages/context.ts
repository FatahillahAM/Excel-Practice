import { createContext } from "react";
import { DEFAULT_LANG, type Lang } from "@/lib/preferences";

/** The language for client components; its own file so tests can start it in English (`src/test/messages.ts`). */
export const LangContext = createContext<Lang>(DEFAULT_LANG);
