import { describe, expect, it } from "vitest";
import { isPresentAtLocation } from "@/lib/availability/location";

const LOC = "LOC_A";

describe("isPresentAtLocation", () => {
  it("defaults to all locations when flag omitted", () => {
    expect(isPresentAtLocation({}, LOC)).toBe(true);
  });

  it("returns true for all locations except absent list", () => {
    expect(
      isPresentAtLocation(
        { present_at_all_locations: true, absent_at_location_ids: ["OTHER"] },
        LOC,
      ),
    ).toBe(true);
    expect(
      isPresentAtLocation(
        { present_at_all_locations: true, absent_at_location_ids: [LOC] },
        LOC,
      ),
    ).toBe(false);
  });

  it("returns false when not at all and not in present list", () => {
    expect(
      isPresentAtLocation(
        { present_at_all_locations: false, present_at_location_ids: ["OTHER"] },
        LOC,
      ),
    ).toBe(false);
  });

  it("returns true when not at all but in present list", () => {
    expect(
      isPresentAtLocation(
        { present_at_all_locations: false, present_at_location_ids: [LOC] },
        LOC,
      ),
    ).toBe(true);
  });

  it("handles empty absent list", () => {
    expect(
      isPresentAtLocation(
        { present_at_all_locations: true, absent_at_location_ids: [] },
        LOC,
      ),
    ).toBe(true);
  });

  it("handles empty present list when at all false", () => {
    expect(
      isPresentAtLocation(
        { present_at_all_locations: false, present_at_location_ids: [] },
        LOC,
      ),
    ).toBe(false);
  });

  it("present list wins when at all false even if absent also set", () => {
    expect(
      isPresentAtLocation(
        {
          present_at_all_locations: false,
          present_at_location_ids: [LOC],
          absent_at_location_ids: [LOC],
        },
        LOC,
      ),
    ).toBe(true);
  });

  it("explicit true with no absent matches all", () => {
    expect(
      isPresentAtLocation({ present_at_all_locations: true }, LOC),
    ).toBe(true);
  });
});
