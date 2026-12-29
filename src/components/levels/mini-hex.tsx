import { Check, Construction, Lock } from "lucide-react";
import type { LevelProgress, LevelState } from "@/core/progress";
import { HexNode, type HexState } from "./hex-node";

export const LEVEL_HEX: Record<LevelState, HexState> = { passed: "passed", active: "active", locked: "locked", under_construction: "uc" };
export const MINI_HEX_ICON = "size-[13px] stroke-3";

/** A level's state as the mini hex of a list (Dashboard, Records). */
export function LevelMiniHex({ level }: { level: Pick<LevelProgress, "number" | "state"> }) {
  return (
    <HexNode state={LEVEL_HEX[level.state]} size="mini">
      {level.state === "passed" && <Check className={MINI_HEX_ICON} />}
      {level.state === "locked" && <Lock className={MINI_HEX_ICON} />}
      {level.state === "under_construction" && <Construction className={MINI_HEX_ICON} />}
      {level.state === "active" && <span className="hx-num">{level.number}</span>}
    </HexNode>
  );
}
