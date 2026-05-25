import { describe, expect, it } from "vitest";
import { formatMoney, formatMoneyOrFallback } from "@/lib/formatting/currency";

describe("formatMoney", () => {
  it("formats cents as USD", () => {
    expect(formatMoney({ amount: 1299, currency: "USD" })).toBe("$12.99");
  });

  it("handles zero", () => {
    expect(formatMoney({ amount: 0, currency: "USD" })).toBe("$0.00");
  });
});

describe("formatMoneyOrFallback", () => {
  it("returns fallback when null", () => {
    expect(formatMoneyOrFallback(null)).toBe("Price varies");
  });
});
