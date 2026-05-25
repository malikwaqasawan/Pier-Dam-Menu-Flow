import { formatInTimeZone } from "date-fns-tz";

export interface AvailabilityPeriodInput {
  dayOfWeek: string;
  startLocalTime: string;
  endLocalTime: string;
}

const DAY_MAP: Record<string, string> = {
  Sun: "SUN",
  Mon: "MON",
  Tue: "TUE",
  Wed: "WED",
  Thu: "THU",
  Fri: "FRI",
  Sat: "SAT",
};

function parseTimeToMinutes(time: string): number {
  const parts = time.split(":");
  const hours = Number(parts[0] ?? 0);
  const minutes = Number(parts[1] ?? 0);
  return hours * 60 + minutes;
}

function isTimeInRange(
  nowMinutes: number,
  start: string,
  end: string,
): boolean {
  const startM = parseTimeToMinutes(start);
  const endM = parseTimeToMinutes(end);

  if (startM <= endM) {
    return nowMinutes >= startM && nowMinutes <= endM;
  }

  // Overnight window (e.g. 22:00 → 02:00)
  return nowMinutes >= startM || nowMinutes <= endM;
}

export function getLocalDayAndTime(
  timezone: string,
  now: Date = new Date(),
): { dayOfWeek: string; timeMinutes: number } {
  const dayAbbrev = formatInTimeZone(now, timezone, "EEE");
  const dayOfWeek = DAY_MAP[dayAbbrev] ?? dayAbbrev.toUpperCase();
  const timeStr = formatInTimeZone(now, timezone, "HH:mm:ss");
  return {
    dayOfWeek,
    timeMinutes: parseTimeToMinutes(timeStr),
  };
}

/** Empty periods means always available (no schedule restriction). */
export function isWithinSchedule(
  periods: AvailabilityPeriodInput[],
  timezone: string,
  now: Date = new Date(),
): boolean {
  if (periods.length === 0) return true;

  const { dayOfWeek, timeMinutes } = getLocalDayAndTime(timezone, now);

  return periods.some(
    (p) =>
      p.dayOfWeek === dayOfWeek &&
      isTimeInRange(timeMinutes, p.startLocalTime, p.endLocalTime),
  );
}

const DAY_LABELS: Record<string, string> = {
  SUN: "Sun",
  MON: "Mon",
  TUE: "Tue",
  WED: "Wed",
  THU: "Thu",
  FRI: "Fri",
  SAT: "Sat",
};

function formatTimeShort(time: string): string {
  const [h, m] = time.split(":");
  const hour = Number(h);
  const min = Number(m ?? 0);
  const suffix = hour >= 12 ? "pm" : "am";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return min === 0 ? `${h12}${suffix}` : `${h12}:${String(min).padStart(2, "0")}${suffix}`;
}

/** Human-readable hint for disabled items (not exhaustive). */
export function buildScheduleLabel(
  periods: AvailabilityPeriodInput[],
): string | null {
  if (periods.length === 0) return null;

  const byDay = new Map<string, AvailabilityPeriodInput[]>();
  for (const p of periods) {
    const list = byDay.get(p.dayOfWeek) ?? [];
    list.push(p);
    byDay.set(p.dayOfWeek, list);
  }

  const parts = [...byDay.entries()].slice(0, 3).map(([day, windows]) => {
    const label = DAY_LABELS[day] ?? day;
    const times = windows
      .map((w) => `${formatTimeShort(w.startLocalTime)}–${formatTimeShort(w.endLocalTime)}`)
      .join(", ");
    return `${label} ${times}`;
  });

  return parts.join(" · ");
}
