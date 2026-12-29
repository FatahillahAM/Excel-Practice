/** The city of an IANA zone: "Asia/Jakarta" → "Jakarta", "America/New_York" → "New York". */
function zoneCity(zone: string): string {
  return zone.split("/").at(-1)!.replaceAll("_", " ");
}

/** "WIB · Jakarta": the zone's short name at `now` (Indonesian: WIB, WITA, WIT; "GMT+1" where it has none) and its city. */
export function timeZoneLabel(zone: string, now: Date): string {
  const name = new Intl.DateTimeFormat("id-ID", { timeZone: zone, timeZoneName: "short" }).formatToParts(now).find((part) => part.type === "timeZoneName")?.value;
  const city = zoneCity(zone);
  return name === undefined || name === city ? city : `${name} · ${city}`;
}
