import { cache } from "react";
import type { Lang } from "@/lib/preferences";
import { readPreferences } from "@/lib/preferences-server";
import { messagesIn, type Messages } from ".";

/** This device's language (the `lang` cookie). */
export const getLang = cache(async (): Promise<Lang> => (await readPreferences()).lang);

/** The app texts for this request: pages, `generateMetadata` and other async server code. */
export const getMessages = cache(async (): Promise<Messages> => messagesIn(await getLang()));
