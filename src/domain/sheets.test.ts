import { describe, expect, it } from "vitest";
import { moveWord, newestSheet, sortSheets } from "./sheets";

const sheets = [
  { id: "a", title: "חיות", dictationDate: "2026-11-02", createdAt: "2026-11-02T10:00:00.000Z", updatedAt: "", wordIds: ["2", "1"] },
  { id: "b", title: "הכתבת החורף", dictationDate: "2026-12-20", createdAt: "2026-12-20T10:00:00.000Z", updatedAt: "", wordIds: [] },
  { id: "c", title: "12.12.2026", dictationDate: "2026-12-20", createdAt: "2026-12-21T10:00:00.000Z", updatedAt: "", wordIds: [] },
];

describe("sheets", () => {
  it("opens the newest date, and the later creation when the date ties", () => {
    expect(newestSheet(sheets)?.id).toBe("c");
    expect(newestSheet([])).toBeNull();
  });

  it("sorts the parent list by date or by Hebrew name without touching word order", () => {
    expect(sortSheets(sheets, "date").map((sheet) => sheet.id)).toEqual(["c", "b", "a"]);
    expect(sortSheets(sheets, "name").map((sheet) => sheet.id)).toEqual(["c", "b", "a"]);
  });

  it("moves a word and leaves the rest of the parent order in place", () => {
    expect(moveWord(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(moveWord(["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
    expect(moveWord(["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
  });
});
