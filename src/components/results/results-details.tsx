"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type Ref } from "react";
import { useMessages } from "#messages";
import type { QuestionResult } from "@/core/grading/result";
import { ReasonText } from "@/components/ui/rich-text";
import { TipsCard } from "./tips-card";
import { usePlayOnce } from "./use-play-once";

/** Quiet time after the last `scroll` event before the shown card is read from the scroll position. */
export const SCROLL_SETTLE_MS = 120;

const tipAnchor = (questionNumber: number) => `tip-${questionNumber}`;

const NAV_BUTTON =
  "grid size-11 place-items-center rounded-[10px] border border-input-border bg-card text-foreground sm:size-8 " +
  "aria-disabled:cursor-default aria-disabled:text-muted-foreground aria-disabled:opacity-60";

/** A question that carries a Tip (`tip` may be missing altogether in data older than the schema). */
type TippedQuestion = QuestionResult & { tip: NonNullable<QuestionResult["tip"]> };
const hasTip = (question: QuestionResult): question is TippedQuestion => question.tip != null;

/** One Tips Card: a Tip and every question that carries it (5.5: one card per Tip id). */
export interface TipCardEntry {
  tip: TippedQuestion["tip"];
  questions: { number: number; correct: boolean }[];
}

/**
 * The Tips Cards of a Result: one per Tip id, in the order each id first
 * appears, listing every question that carries it (two questions with the
 * same Tip show one card, "Soal 2" and "Soal 4" on it).
 */
export function tipCards(questions: readonly QuestionResult[]): TipCardEntry[] {
  const cards = new Map<string, TipCardEntry>();
  for (const question of questions.filter(hasTip)) {
    const card = cards.get(question.tip.id);
    if (card) card.questions.push({ number: question.number, correct: question.correct });
    else cards.set(question.tip.id, { tip: question.tip, questions: [{ number: question.number, correct: question.correct }] });
  }
  return [...cards.values()];
}

/** The anchor of the card that carries `questionNumber`'s Tip: the card's first question. */
function cardAnchor(cards: readonly TipCardEntry[], questionNumber: number): string {
  const card = cards.find((entry) => entry.questions.some((q) => q.number === questionNumber));
  return tipAnchor(card?.questions[0].number ?? questionNumber);
}

interface CarouselHandle {
  /** Shows and focuses the card of that question; `false` when it has none. */
  showQuestion: (questionNumber: number) => boolean;
}

/**
 * Below the Outcome panel (EXPERIENCE.md › Results): the Wrong Answer Rows (or
 * "Semua benar!"), then the Tips Carousel with one Tips Card per Tip id
 * (`tipCards`). Reasons show their cells and functions as `<code lang="en">`. Rendered from the stored `Result`'s questions only.
 */
export function ResultsDetails({
  questions,
  levelNumber,
  scene = false,
}: {
  questions: readonly QuestionResult[];
  levelNumber: number | null;
  /** May the sections lift in while scrolled (from `resultsMotion`)? Also off on Save-Data / low memory, and for a section already in view at mount. */
  scene?: boolean;
}) {
  const t = useMessages();
  const play = usePlayOnce(scene, { scene: true });
  const answersRef = useRef<HTMLElement>(null);
  const tipsRef = useRef<HTMLElement>(null);
  // Only sections still below the viewport at mount lift in; one already (partly) in view stays at rest.
  const [below, setBelow] = useState({ answers: false, tips: false });
  useLayoutEffect(() => {
    const under = (node: HTMLElement | null) => node !== null && node.getBoundingClientRect().top >= window.innerHeight;
    setBelow({ answers: under(answersRef.current), tips: under(tipsRef.current) });
  }, []);
  const answersLift = play && below.answers ? "lift" : undefined;
  const tipsLift = play && below.tips ? "lift" : undefined;
  const wrong = questions.filter((question) => !question.correct);
  const cards = tipCards(questions);
  const carousel = useRef<CarouselHandle>(null);

  function seeTip(event: MouseEvent<HTMLAnchorElement>, questionNumber: number) {
    // A modified or non-primary click (new tab, download…) is the browser's.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (carousel.current?.showQuestion(questionNumber)) event.preventDefault();
  }

  return (
    <>
      {wrong.length === 0 ? (
        <section ref={answersRef} data-slot="all-correct" data-scene={answersLift} aria-label={t.results.answers}>
          <p className="rounded-md bg-success-soft px-3.5 py-3 text-[15px] font-bold text-success">
            {t.results.allCorrect}
          </p>
        </section>
      ) : (
        <section ref={answersRef} data-slot="wrong-answers" data-scene={answersLift} aria-labelledby="results-wrong-heading" className="flex flex-col gap-2.5">
          <h2 id="results-wrong-heading" className="flex items-center gap-2.5 text-[16px] font-extrabold">
            {t.results.wrongAnswers} <span className="font-mono text-[12px] font-bold text-muted-foreground">{wrong.length}</span>
          </h2>
          <ul className="grid gap-2.5">
            {wrong.map((question) => (
              <li
                key={question.number}
                data-slot="wrong-answer-row"
                className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 rounded-md bg-destructive-soft px-3.5 py-3 sm:grid-cols-[auto_1fr_auto]"
              >
                <span className="text-[14px] font-extrabold whitespace-nowrap text-destructive">
                  <span aria-hidden="true">✗</span> <span>{t.results.question(question.number)}</span>
                </span>
                <p lang="id" className="text-foreground [overflow-wrap:anywhere]">
                  {question.reasonText === null ? null : <ReasonText text={question.reasonText} />}
                </p>
                {hasTip(question) ? (
                  <a
                    href={`#${cardAnchor(cards, question.number)}`}
                    onClick={(event) => seeTip(event, question.number)}
                    aria-label={`${t.results.seeTip}, ${t.results.question(question.number)}`}
                    className="col-start-2 inline-flex min-h-6 min-w-6 items-center justify-self-start text-[13px] font-bold whitespace-nowrap text-primary underline-offset-4 hover:underline sm:col-start-3"
                  >
                    {t.results.seeTip}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {cards.length > 0 ? (
        // Keyed on its cards: another list of Tips starts again at the first card.
        <TipsCarousel key={cards.map((card) => card.questions[0].number).join(",")} ref={carousel} cards={cards} levelNumber={levelNumber} lift={tipsLift} sectionRef={tipsRef} />
      ) : null}
    </>
  );
}

/**
 * Tips Carousel: moves exactly one card per Prev/Next press or Left/Right
 * arrow (on its region or on a card), never by itself; at an end the button is
 * `aria-disabled` and keeps focus. The current card is marked (`data-current`,
 * `aria-current`, a `primary` border), so the position shows even when the
 * track cannot scroll. "Tip k of n" is a polite live region. Smooth scrolling
 * is CSS (`scroll-smooth`), so the global reduced-motion rule turns it off.
 */
function TipsCarousel({
  cards,
  levelNumber,
  lift,
  sectionRef,
  ref,
}: {
  cards: readonly TipCardEntry[];
  levelNumber: number | null;
  lift: "lift" | undefined;
  sectionRef: Ref<HTMLElement>;
  ref: Ref<CarouselHandle>;
}) {
  const t = useMessages();
  const count = cards.length;
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  /** Where the track sits when card `i` is shown: its left edge, capped at the end of the track (the last cards share it). */
  function targetLeft(i: number): number {
    const track = trackRef.current;
    const slide = slideRefs.current[i];
    if (!track || !slide) return 0;
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    return Math.min(Math.max(0, slide.offsetLeft - (slideRefs.current[0]?.offsetLeft ?? 0)), max);
  }

  function select(next: number) {
    indexRef.current = next;
    setIndex(next);
  }

  function show(next: number) {
    const clamped = Math.min(Math.max(next, 0), count - 1);
    select(clamped);
    trackRef.current?.scrollTo({ left: targetLeft(clamped) });
  }

  /** One card back or forward; `false` at an end. */
  function step(delta: -1 | 1): boolean {
    const next = indexRef.current + delta;
    if (next < 0 || next > count - 1) return false;
    show(next);
    return true;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const onTrack = event.target === event.currentTarget;
    const onSlide = slideRefs.current.includes(event.target as HTMLDivElement);
    if (!onTrack && !onSlide) return;
    event.preventDefault();
    const moved = step(event.key === "ArrowRight" ? 1 : -1);
    // Focus was on a card ("See tip"): it follows to the card now shown.
    if (moved && onSlide) slideRefs.current[indexRef.current]?.focus({ preventScroll: true });
  }

  useImperativeHandle(ref, () => ({
    showQuestion(questionNumber) {
      const target = cards.findIndex((card) => card.questions.some((question) => question.number === questionNumber));
      const track = trackRef.current;
      if (target < 0 || !track) return false;
      track.scrollIntoView({ block: "nearest" });
      show(target);
      slideRefs.current[target]?.focus({ preventScroll: true });
      return true;
    },
  }));

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The track was scrolled by the user (swipe, wheel) or by the browser (a `#tip-N` anchor before hydration).
    const sync = () => {
      const left = track.scrollLeft;
      // The current card sits here (after a button press, or as one of the cards sharing the end): keep it.
      if (Math.abs(left - targetLeft(indexRef.current)) <= 2) return;
      // Otherwise the card whose position is nearest; of the cards sharing the end, the first (its left edge is nearest).
      let nearest = 0;
      let best = Number.POSITIVE_INFINITY;
      for (let i = 0; i < count; i += 1) {
        const distance = Math.abs(left - targetLeft(i));
        if (distance < best) {
          best = distance;
          nearest = i;
        }
      }
      select(nearest);
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(sync, SCROLL_SETTLE_MS);
    };
    const onScrollEnd = () => {
      clearTimeout(timer);
      sync();
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", onScrollEnd);
    sync();
    // A resized track has other positions: put the current card back at its own.
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => track.scrollTo({ left: targetLeft(indexRef.current) }));
    observer?.observe(track);
    return () => {
      clearTimeout(timer);
      observer?.disconnect();
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", onScrollEnd);
    };
    // `targetLeft` and `select` use refs and a state setter only.
  }, [count]);

  const atStart = index <= 0;
  const atEnd = index >= count - 1;

  return (
    <section ref={sectionRef} data-slot="tips" data-scene={lift} aria-labelledby="results-tips-heading" className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-3">
        <h2 id="results-tips-heading" className="text-[16px] font-extrabold">
          {t.nav.tips}
        </h2>
        <div className="flex items-center gap-2">
          <p aria-live="polite" className="mr-1 text-[12px] font-medium text-muted-foreground">
            {t.results.tipOf(index + 1, count)}
          </p>
          <button type="button" aria-label={t.results.previousTip} aria-disabled={atStart} onClick={() => step(-1)} className={NAV_BUTTON}>
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <button type="button" aria-label={t.results.nextTip} aria-disabled={atEnd} onClick={() => step(1)} className={NAV_BUTTON}>
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      <div className="relative after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-12 after:bg-linear-to-r after:from-transparent after:to-background after:content-['']">
        <div
          ref={trackRef}
          role="region"
          aria-roledescription={t.results.carousel}
          aria-label={t.results.tips}
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="relative flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-smooth rounded-lg py-0.5 pr-12 pl-0.5 [scrollbar-width:none] focus-visible:outline-offset-0"
        >
          {cards.map((card, i) => (
            <div
              key={card.tip.id}
              ref={(node) => {
                slideRefs.current[i] = node;
              }}
              role="group"
              aria-roledescription={t.results.slide}
              aria-label={t.results.tipOf(i + 1, count)}
              aria-current={i === index ? "true" : undefined}
              data-current={i === index ? "true" : undefined}
              // Focusable by "See tip" only, never a tab stop.
              tabIndex={-1}
              className="w-[272px] max-w-[82vw] flex-none snap-start scroll-ml-0.5 rounded-lg focus-visible:-outline-offset-2"
            >
              <TipsCard
                id={tipAnchor(card.questions[0].number)}
                tip={card.tip}
                questions={card.questions}
                levelNumber={levelNumber}
                className={i === index ? "border-primary" : undefined}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
