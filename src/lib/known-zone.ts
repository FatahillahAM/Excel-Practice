/** The zone dates fall back to without a (known) profile zone. */
export const FALLBACK_ZONE = "Asia/Jakarta";

/** `zone`, or `FALLBACK_ZONE` for one this server does not know. */
export function knownZone(zone: string): string {
  try {
    new Intl.DateTimeFormat("id-ID", { timeZone: zone });
    return zone;
  } catch {
    return FALLBACK_ZONE;
  }
}
