import { describe, expect, it } from "vitest";
import { dateFromTitle } from "./dateFromTitle";

describe("dateFromTitle", () => {
  it("reads a dotted day-month-year", () => {
    expect(dateFromTitle("2.11.2026")).toBe("2026-11-02");
    expect(dateFromTitle("02.11.2026")).toBe("2026-11-02");
  });

  it("reads slashes and an ISO date", () => {
    expect(dateFromTitle("2/11/2026")).toBe("2026-11-02");
    expect(dateFromTitle("2026-12-20")).toBe("2026-12-20");
  });

  it("accepts a leap day and rejects a non-leap day", () => {
    expect(dateFromTitle("29.2.2028")).toBe("2028-02-29");
    expect(dateFromTitle("29.2.2027")).toBeNull();
  });

  it("rejects names, two-digit years, and impossible dates", () => {
    expect(dateFromTitle("הכתבת החורף")).toBeNull();
    expect(dateFromTitle("12.3.26")).toBeNull();
    expect(dateFromTitle("13.13.2026")).toBeNull();
    expect(dateFromTitle("31.4.2026")).toBeNull();
    expect(dateFromTitle("  12.12.2026  ")).toBe("2026-12-12");
  });
});
