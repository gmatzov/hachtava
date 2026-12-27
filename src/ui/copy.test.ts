import { describe, expect, it } from "vitest";
import { hearLabel, practiceCount, showDate } from "./copy";

describe("practice copy", () => {
  it("starts as hear and becomes replay after the reading finishes", () => {
    expect(hearLabel(false)).toBe("תשמע");
    expect(hearLabel(true)).toBe("עוד פעם");
  });

  it("counts words from one", () => {
    expect(practiceCount(0, 12)).toBe("מילה 1 מתוך 12");
  });

  it("shows a date as day.month.year", () => {
    expect(showDate("2026-12-02")).toBe("2.12.2026");
  });
});
