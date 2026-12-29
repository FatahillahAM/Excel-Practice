import type { TipGroup } from "@/core/progress";
import type { Messages } from "@/messages";

/** "Level 3", or the final exam's name. */
export const tipGroupLabel = (t: Messages, group: TipGroup): string => (group === "final" ? t.finalExam.name : `Level ${group}`);
