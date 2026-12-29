/** Why Start is not offered right now (an attempt in progress); shown under the disabled button. */
export interface StartLock {
  reason: string;
  /** The attempt in progress: the caption links to its exam screen ("Ke percobaan itu"). */
  attemptId?: string;
}
