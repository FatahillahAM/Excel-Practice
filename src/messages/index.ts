import type { Lang } from "@/lib/preferences";
import { en } from "./en";
import { id, type Messages } from "./id";

export type { LoginError, Messages, StartError, TextPart } from "./id";

const MESSAGES: Record<Lang, Messages> = { id, en };

/** The app texts of `lang`. Components use `useMessages()` (`#messages`), async server code `getMessages()` (`./server`). */
export const messagesIn = (lang: Lang): Messages => MESSAGES[lang];
