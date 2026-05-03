import { fromZonedTime, toZonedTime } from "date-fns-tz";

const NOON_UTC_SUFFIX = "T12:00:00.000Z";

export function getUserTimezone(): string {
  try {
    if (typeof Intl !== "undefined" && typeof Intl.DateTimeFormat === "function") {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) return tz;
    }
  } catch {
    // fall through to UTC
  }
  return "UTC";
}

export function hasExplicitTime(iso: string): boolean {
  if (!iso) return false;
  return !iso.endsWith(NOON_UTC_SUFFIX);
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function composeIsoFromLocal(
  ymd: string,
  hour: number | null | undefined,
  minute: number | null | undefined,
  tz: string = getUserTimezone(),
): string {
  if (hour === null || hour === undefined || minute === null || minute === undefined) {
    return `${ymd}${NOON_UTC_SUFFIX}`;
  }
  const local = `${ymd}T${pad2(hour)}:${pad2(minute)}:00`;
  return fromZonedTime(local, tz).toISOString();
}

export function extractLocalParts(
  iso: string,
  tz: string = getUserTimezone(),
): { ymd: string; hour: number | null; minute: number | null } {
  const zoned = toZonedTime(iso, tz);
  const year = zoned.getFullYear();
  const month = zoned.getMonth() + 1;
  const day = zoned.getDate();
  const ymd = `${year}-${pad2(month)}-${pad2(day)}`;

  if (!hasExplicitTime(iso)) {
    return { ymd, hour: null, minute: null };
  }

  return { ymd, hour: zoned.getHours(), minute: zoned.getMinutes() };
}
