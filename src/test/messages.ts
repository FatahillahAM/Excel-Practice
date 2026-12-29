import { createContext } from "react";
import { vi } from "vitest";
import type { Lang } from "@/lib/preferences";
import { en } from "@/messages/en";

/** Every test starts in English (9.9); `<LangProvider lang="id">` or a mock of its own picks Indonesian. */
vi.mock("@/messages/context", () => ({ LangContext: createContext<Lang>("en") }));
vi.mock("@/messages/server", () => ({ getLang: async () => "en", getMessages: async () => en }));
