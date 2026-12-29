import { describe, expect, it } from "vitest";
import { editReturnLabel, hearLabel, hearWordLabel, moveWordLabel, practiceCount, revealLabel, showDate, writePrompt } from "./copy";

describe("practice copy", () => {
  it("keeps one hear label before and after the reading", () => {
    expect(hearLabel()).toBe("מתחילים לשמוע");
  });

  it("names the way back to the sheet the parent is editing", () => {
    expect(editReturnLabel()).toBe("חזרה לדף העריכה");
  });

  it("lets the parent hear a word and move it with one control", () => {
    expect(hearWordLabel()).toBe("השמע");
    expect(moveWordLabel()).toBe("הזז");
  });

  it("hides the word again after it was shown", () => {
    expect(revealLabel(false)).toBe("תראה את המילה");
    expect(revealLabel(true)).toBe("תסתיר את המילה");
  });

  it("tells the child to write, then what comes after the reading", () => {
    expect(writePrompt(false, false)).toEqual(["תִּכְתּוֹב עַל הַדַּף"]);
    expect(writePrompt(true, false)).toEqual(["תִּכְתּוֹב עַל הַדַּף", "אַחַר כָּךְ הַבָּא"]);
    expect(writePrompt(true, true)).toEqual(["תִּכְתּוֹב עַל הַדַּף", "סִיַּמְתָּ"]);
  });

  it("counts words from one", () => {
    expect(practiceCount(0, 12)).toBe("מילה 1 מתוך 12");
  });

  it("shows a date as day.month.year", () => {
    expect(showDate("2026-12-02")).toBe("2.12.2026");
  });
});
