import { Check, Construction, Flag, Lock, Trophy } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useMessages } from "#messages";
import { HexNode } from "@/components/levels/hex-node";
import { FinalExamCounter } from "@/components/final-exam/final-exam-counter";
import { STATE_ICON } from "@/components/levels/level-node";
import type { LevelModule } from "@/core/content/level-module";
import { FINAL_EXAM, LAST_AVAILABLE_LEVEL } from "@/content/levels";
import { CURRICULUM, type FinalExamStanding, type ItemRecord, type LevelState } from "@/core/progress";
import { formatElapsed } from "@/core/services/attempts/elapsed";
import { cn } from "@/lib/utils";
import { levelPanel, PRACTICE_COUNT, startText, type PipState, type TestResult } from "./level-panel";
import { comingSoonLine } from "@/components/results/outcome";
import { MateriSheet } from "@/components/materi/materi-sheet";
import { ON_PHONE_HIDDEN } from "./phone-gate";
import { AttemptLink, PhoneStartNote, StartControl } from "./start-control";
import type { StartLock } from "./start-lock";

const LABEL = "font-mono text-[11px] leading-[1.2] font-bold tracking-[0.1em] uppercase";
const CAPTION = "text-xs leading-[1.4] font-medium";
const VALUE = "font-mono text-[15px] font-semibold text-muted-foreground tabular-nums";
/** An item without a graded (or timed) attempt yet. */
const NO_VALUE = "—";
/** The panel card (`globals.css` › Level Detail Panel): head, a body that scrolls, the foot with the Primary Button. */
const PANEL = "lp";
const MINI_ICON = "size-[13px] stroke-3";

/** A part's place in the staggered entrance (DESIGN.md › Motion › Panel in: 45 ms apart). */
const order = (index: number) => ({ "--k": index }) as CSSProperties;

/** The head's look: open (glow haze), locked, Under Construction (hatch), the Ujian Akhir (records island). */
type Tone = "open" | "locked" | "uc" | "final";

/** The eyebrow: the state icon, "Level N · <state>" (or the state alone without a number). */
function Eyebrow({ number, state }: { number: number | null; state: LevelState }) {
  const t = useMessages();
  const Icon = STATE_ICON[state];
  return (
    <p data-slot="panel-eyebrow" className={cn(LABEL, "lp-eb")}>
      <Icon aria-hidden="true" className={cn("size-3.5", state === "locked" && "text-warning")} />
      {number !== null ? `Level ${number} · ${t.levels.state[state]}` : t.levels.state[state]}
    </p>
  );
}

/**
 * The panel head (9.3 mockup): the mini hex of the node, the eyebrow, the
 * name (focus target on open) and the functions. The Close button is the
 * Level Map's (it sits over the head's top right corner).
 */
function PanelHead({
  tone,
  hex,
  headingId,
  number,
  state,
  name,
  functions,
}: {
  tone: Tone;
  hex: ReactNode;
  headingId: string;
  number: number | null;
  state: LevelState;
  name: string;
  functions?: readonly string[];
}) {
  return (
    <header className="lp-head" data-tone={tone}>
      <span className="lp-anim" style={order(0)}>
        {hex}
      </span>
      <div className="lp-anim min-w-0" style={order(1)}>
        <Eyebrow number={number} state={state} />
        <h2 id={headingId} className="lp-title" tabIndex={-1}>
          {name}
        </h2>
        {functions && functions.length > 0 && <p className="lp-fn">{functions.join(" · ")}</p>}
      </div>
    </header>
  );
}

/**
 * The read-only Level Detail Panel of a locked or Under Construction level,
 * Ujian Akhir or the side track: eyebrow, name, functions when known, and
 * the reason (locked: which Test opens it, or `reason` for a node without a
 * number: the Ujian Akhir)
 * or the Under Construction Tag. No Start anywhere (CAP-1, CAP-15).
 */
export function ReadOnlyLevelPanel({
  idBase,
  number,
  name,
  state,
  functions,
  reason,
  final = false,
}: {
  idBase: string;
  number: number | null;
  name: string;
  state: "locked" | "under_construction";
  functions?: readonly string[];
  reason?: string;
  /** The Ujian Akhir: its head is the records island with a flag. */
  final?: boolean;
}) {
  const t = useMessages();
  const headingId = `${idBase}-heading`;
  const lockText = reason ?? (number !== null ? t.levels.locked(number - 1) : undefined);
  const locked = state === "locked";
  const Icon = final ? Flag : locked ? Lock : Construction;
  return (
    <section aria-labelledby={headingId} data-readonly="true" className={PANEL}>
      <PanelHead
        tone={final ? "final" : locked ? "locked" : "uc"}
        hex={
          <HexNode state={locked ? "locked" : "uc"} size="mini" final={final}>
            <Icon className={MINI_ICON} />
          </HexNode>
        }
        headingId={headingId}
        number={number}
        state={state}
        name={name}
        functions={functions}
      />
      <div className="lp-body">
        {locked && lockText !== undefined ? (
          <p id={`${idBase}-reason`} className="lp-lock lp-anim" style={order(2)}>
            <Lock aria-hidden="true" className="size-4 shrink-0 text-warning" />
            {lockText}
          </p>
        ) : (
          <p className="lp-anim" style={order(2)}>
            <span
              data-slot="under-construction-tag"
              className={cn(LABEL, "inline-block rounded-[6px] border border-dashed border-border px-2 py-1 text-muted-foreground")}
            >
              {t.levels.state.under_construction}
            </span>
          </p>
        )}
      </div>
    </section>
  );
}

/** The level whose Test opens the Ujian Akhir (7.4). */
export const LAST_LEVEL = CURRICULUM[CURRICULUM.length - 1].number;

/**
 * The Ujian Akhir's panel once it is open (Test L09 passed, 7.4): eyebrow,
 * name, the functions it asks for, what to expect (60 minutes with the timer
 * in Excel's status bar and Finish on its own at the end, no hints, three
 * data files to move out first), the pass rule and counter "Lolos
 * berturut-turut: n/5" with the Lulus tag and line once Lulus (7.5; hidden
 * when `standing` could not be read), its best score and record time
 * (`bestScores()`, `records()`), and "Start Ujian Akhir" (`startLock`
 * disables it with its reason, as on a level). It can be taken again, Lulus
 * or not.
 */
export function FinalExamPanel({
  functions,
  startLock,
  standing = null,
  record,
  bestScore,
}: {
  functions: readonly string[];
  startLock?: StartLock;
  /** The pass counter and Lulus (`finalExamStanding`); `null` hides them. */
  standing?: FinalExamStanding | null;
  /** The Ujian Akhir's record time (`records()`). */
  record?: ItemRecord;
  /** The Ujian Akhir's best score (`bestScores()`). */
  bestScore?: number;
}) {
  const t = useMessages();
  const headingId = "level-final-heading";
  const minutes = Math.round(FINAL_EXAM.timeLimitS / 60);
  return (
    <section aria-labelledby={headingId} data-slot="final-exam-panel" className={PANEL}>
      <PanelHead
        tone="final"
        hex={
          <HexNode state="active" size="mini" final>
            <Flag className={MINI_ICON} />
          </HexNode>
        }
        headingId={headingId}
        number={null}
        state="active"
        name={t.finalExam.name}
        functions={functions}
      />
      <div className="lp-body">
        <ul className="lp-anim flex list-disc flex-col gap-1 pl-5 text-sm leading-[1.4]" style={order(2)}>
          <li>{t.levels.examTime(minutes)}</li>
          <li>{t.levels.examNoHints}</li>
          <li>{t.levels.examFiles}</li>
          <li>{t.finalExam.rule(minutes)}</li>
        </ul>
        {standing !== null && (
          <div data-slot="final-exam-standing" className="lp-anim flex flex-col gap-1" style={order(3)}>
            <FinalExamCounter standing={standing} className="font-bold" />
            {standing.lulus && (
              <p data-slot="final-exam-lulus" className="text-sm leading-[1.4] font-medium text-primary">
                {t.finalExam.lulusPanel}
              </p>
            )}
          </div>
        )}
        <p data-slot="final-exam-best" className={cn(CAPTION, "lp-anim text-muted-foreground")} style={order(4)}>
          {t.levels.best} <span className={VALUE}>{bestScore === undefined ? NO_VALUE : String(bestScore)}</span> · {t.levels.record}{" "}
          <span data-slot="record-time" className={VALUE}>
            {record ? formatElapsed(record.seconds) : NO_VALUE}
          </span>
        </p>
      </div>
      <footer className="lp-foot lp-anim" style={order(5)}>
        <StartControl itemId={FINAL_EXAM.itemId} text={t.start.finalExam} lock={startLock} fullWidth />
      </footer>
    </section>
  );
}

const PIP: Record<PipState, string> = {
  done: "bg-primary",
  next: "bg-[repeating-linear-gradient(-45deg,var(--glow)_0_3px,transparent_3px_6px)] shadow-[inset_0_0_0_1.5px_var(--primary)]",
  pending: "bg-card shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]",
};

/**
 * Level Detail Panel (DESIGN.md, EXPERIENCE.md; `key-level-map.html`), opened
 * from a Level Map node (side panel; bottom sheet on a phone). Eyebrow per
 * state, best score and record time per row (`records()`, 4.4). Header,
 * Practice Pips with "x/5 practices done", one row per practice and the
 * Test, and one Primary Button in the foot for the next item ("Start
 * Practice N", "Start Test", "Try the Test again"). Done practices and a
 * passed Test carry "Practice again" (CAP-11; never changes pips, gate or
 * level status). `startLock` (an attempt in progress) disables every one of
 * them, with its reason shown once. Level 4 passed shows the V1 end line.
 * Each Practice with content opens its Materi Sheet (5.7): the next one from
 * a row right above Start, the others from their row; it never gates Start.
 */
export function LevelDetailPanel({
  level,
  completed = new Set<string>(),
  result,
  state = "active",
  startLock,
  records,
  bestScores,
  lastLevel = LAST_AVAILABLE_LEVEL,
}: {
  level: LevelModule;
  completed?: ReadonlySet<string>;
  result?: TestResult;
  /** The level's progress state (`levelProgress`); locked / Under Construction show the read-only panel. */
  state?: LevelState;
  startLock?: StartLock;
  /** Record time per item (`records()`, 4.4). */
  records?: ReadonlyMap<string, ItemRecord>;
  /** Best score per item (`bestScores()`). */
  bestScores?: ReadonlyMap<string, number>;
  /** The last level with content (default: the registry's): its passed Test shows the "coming soon" line. */
  lastLevel?: number;
}) {
  const t = useMessages();
  if (state === "locked" || state === "under_construction") {
    return <ReadOnlyLevelPanel idBase={`level-${level.id}`} number={level.number} name={t.item.levelName(level.name)} state={state} functions={level.functions} />;
  }
  const best = (itemId: string | null) => {
    const score = itemId ? bestScores?.get(itemId) : undefined;
    return score === undefined ? NO_VALUE : String(score);
  };
  const time = (itemId: string | null) => {
    const record = itemId ? records?.get(itemId) : undefined;
    return record ? formatElapsed(record.seconds) : NO_VALUE;
  };
  const panel = levelPanel(level, completed, result);
  // The next Practice's Materi sits right above its Start (5.7); the other practices carry theirs in their row.
  const nextPractice = panel.practices.find((practice) => practice.status === "next");
  const headingId = `level-${level.id}-heading`;
  const passed = state === "passed";
  // The lock reason is shown once: under the Primary Button, else in its own line.
  const lockLineId = panel.primary ? `start-${panel.primary.itemId}-lock` : `level-${level.id}-lock`;
  const againControl = (itemId: string) => (
    <StartControl itemId={itemId} text={t.start.practiceAgain} variant="secondary" lock={startLock} reasonId={startLock ? lockLineId : undefined} />
  );

  /** Best and Record (hidden on a phone, where the status line carries them). */
  const values = (itemId: string | null) => (
    <dl className="prow-vals">
      <div>
        <dt>{t.levels.best}</dt>
        <dd className={VALUE}>{best(itemId)}</dd>
      </div>
      <div>
        <dt>{t.levels.record}</dt>
        <dd data-slot="record-time" className={VALUE}>
          {time(itemId)}
        </dd>
      </div>
    </dl>
  );
  const phoneValues = (itemId: string | null) => (
    <span className="prow-ph">
      {t.levels.best} {best(itemId)} · {time(itemId)}
    </span>
  );
  const testState = panel.test.status === "passed" ? "done" : panel.test.status === "open" || panel.test.status === "failed" ? "next" : "pending";

  return (
    <section aria-labelledby={headingId} className={PANEL}>
      <PanelHead
        tone="open"
        hex={
          <HexNode state={passed ? "passed" : "active"} size="mini">
            {passed ? <Check className={MINI_ICON} /> : <span className="hx-num">{level.number}</span>}
          </HexNode>
        }
        headingId={headingId}
        number={level.number}
        state={passed ? "passed" : "active"}
        name={t.item.levelName(level.name)}
        functions={level.functions}
      />

      <div className="lp-body">
        <div className="lp-anim flex items-center gap-3" style={order(2)}>
          <div aria-hidden="true" className="flex flex-1 gap-1">
            {panel.pips.map((pip, index) => (
              <span key={index} data-pip={pip} className={cn("h-2 flex-1 rounded-[3px]", PIP[pip])} />
            ))}
          </div>
          <span className={cn(CAPTION, "whitespace-nowrap text-muted-foreground")}>
            {t.levels.practicesDone(panel.doneCount, PRACTICE_COUNT)}
          </span>
        </div>

        <ol aria-label={t.levels.practices} className="lp-rows">
          {panel.practices.map((practice, index) => {
            const muted = practice.status === "unavailable";
            const materi = practice.status !== "next" && practice.materi.length > 0;
            const again = practice.practiceAgain && practice.itemId;
            return (
              <li key={practice.number} data-s={practice.status} className="prow lp-anim" style={order(3 + index)}>
                <span aria-hidden="true" className="prow-st">
                  {practice.status === "done" ? <Check className="size-4 stroke-3" /> : practice.number}
                </span>
                <div className="min-w-0">
                  <b className={cn("block", muted && "text-muted-foreground")}>{t.item.practice(practice.number)}</b>
                  <span className="prow-sub">
                    {t.levels.practiceStatus[practice.status]}
                    {!muted && phoneValues(practice.itemId)}
                  </span>
                </div>
                {values(practice.itemId)}
                {(materi || again) && (
                  <div className={cn("prow-more", !materi && ON_PHONE_HIDDEN)}>
                    {materi && <MateriSheet itemLabel={t.item.practice(practice.number)} cards={practice.materi} levelId={level.id} />}
                    {again && againControl(practice.itemId!)}
                  </div>
                )}
              </li>
            );
          })}
          <li data-slot="test-row" data-s={testState} className="prow prow-test lp-anim" style={order(8)}>
            <span aria-hidden="true" className="prow-st">
              <Trophy className="size-4" />
            </span>
            <div className="min-w-0">
              <b
                className={cn(
                  "block",
                  (panel.test.status === "locked" || panel.test.status === "unavailable") && "text-muted-foreground",
                )}
              >
                {t.item.test}
              </b>
              {panel.test.status === "locked" && (
                <span className="prow-sub">
                  <Lock aria-hidden="true" className="mr-1 inline size-[13px] shrink-0 align-[-2px] text-warning" />
                  {t.levels.testLocked(PRACTICE_COUNT, panel.test.toGo)}
                </span>
              )}
              {panel.test.status === "open" && (
                <span className="prow-sub" data-tone="primary">
                  {t.levels.testOpen}
                </span>
              )}
              {panel.test.status === "passed" && <span className="prow-sub">{t.levels.testPassed}</span>}
              {panel.test.status === "failed" && <span className="prow-sub">{t.levels.testNotPassed}</span>}
              {panel.test.status === "unavailable" && (
                <>
                  <span className="prow-sub">{t.levels.practiceStatus.unavailable}</span>
                  <span data-slot="test-unavailable" className="prow-sub">
                    {t.levels.testUnavailable}
                  </span>
                </>
              )}
              <span className="prow-sub prow-ph-line">
                {t.levels.best} {best(panel.test.itemId)} · {time(panel.test.itemId)}
              </span>
            </div>
            {values(panel.test.itemId)}
            {panel.test.practiceAgain && panel.test.itemId && <div className={cn("prow-more", ON_PHONE_HIDDEN)}>{againControl(panel.test.itemId)}</div>}
          </li>
        </ol>

        {level.number === lastLevel && panel.test.status === "passed" && (
          <p className="font-bold text-primary">{comingSoonLine(t, lastLevel, !FINAL_EXAM.underConstruction)}</p>
        )}

        {nextPractice && (
          <div data-slot="materi-next" className="lp-anim" style={order(9)}>
            <MateriSheet itemLabel={t.item.practice(nextPractice.number)} cards={nextPractice.materi} levelId={level.id} prominent />
          </div>
        )}

        {/* Nothing to start next (a passed level): on a phone the note stands in for its "again" buttons. */}
        {!panel.primary && !startLock && panel.doneCount > 0 && <PhoneStartNote />}
        {!panel.primary && startLock && (
          <p id={lockLineId} className="text-xs leading-[1.4] font-medium text-muted-foreground">
            {startLock.reason}
            {startLock.attemptId && (
              <>
                {" "}
                <AttemptLink attemptId={startLock.attemptId} />
              </>
            )}
          </p>
        )}
      </div>

      {panel.primary && (
        <footer className="lp-foot lp-anim" style={order(10)}>
          <StartControl itemId={panel.primary.itemId} text={startText(t, panel.primary)} lock={startLock} fullWidth />
        </footer>
      )}
    </section>
  );
}
