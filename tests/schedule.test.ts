import { describe, expect, it } from "vitest";
import {
  buildScheduleLabel,
  isWithinSchedule,
  type AvailabilityPeriodInput,
} from "@/lib/availability/schedule";

const breakfast: AvailabilityPeriodInput[] = [
  {
    dayOfWeek: "MON",
    startLocalTime: "08:00:00",
    endLocalTime: "11:00:00",
  },
];

describe("isWithinSchedule", () => {
  it("returns true when no periods", () => {
    expect(isWithinSchedule([], "America/New_York")).toBe(true);
  });

  it("returns false on wrong day", () => {
    const sunday = new Date("2026-05-24T10:00:00Z");
    expect(isWithinSchedule(breakfast, "America/New_York", sunday)).toBe(false);
  });

  it("returns true inside window", () => {
    const mondayMorning = new Date("2026-05-25T14:00:00Z");
    expect(isWithinSchedule(breakfast, "America/New_York", mondayMorning)).toBe(
      true,
    );
  });

  it("returns false outside window same day", () => {
    const mondayAfternoon = new Date("2026-05-25T20:00:00Z");
    expect(
      isWithinSchedule(breakfast, "America/New_York", mondayAfternoon),
    ).toBe(false);
  });

  it("handles overnight window", () => {
    const lateNight: AvailabilityPeriodInput[] = [
      {
        dayOfWeek: "FRI",
        startLocalTime: "22:00:00",
        endLocalTime: "02:00:00",
      },
    ];
    const fridayLate = new Date("2026-05-30T03:00:00Z");
    expect(isWithinSchedule(lateNight, "America/New_York", fridayLate)).toBe(
      true,
    );
  });
});

describe("buildScheduleLabel", () => {
  it("returns null for empty periods", () => {
    expect(buildScheduleLabel([])).toBeNull();
  });

  it("builds a label for periods", () => {
    const label = buildScheduleLabel(breakfast);
    expect(label).toContain("Mon");
  });
});
