import { describe, expect, it } from "vitest";
import { parseHash } from "./route";

describe("parseHash", () => {
  it("opens practice on the newest sheet", () => {
    expect(parseHash("")).toEqual({ screen: "practice", sheetId: null });
    expect(parseHash("#/")).toEqual({ screen: "practice", sheetId: null });
  });

  it("opens one sheet for practice, editing, or the visible list", () => {
    expect(parseHash("#/practice/abc")).toEqual({ screen: "practice", sheetId: "abc" });
    expect(parseHash("#/sheets")).toEqual({ screen: "sheets" });
    expect(parseHash("#/sheet/abc")).toEqual({ screen: "editor", sheetId: "abc" });
    expect(parseHash("#/sheet/abc/words")).toEqual({ screen: "words", sheetId: "abc" });
    expect(parseHash("#/help")).toEqual({ screen: "help", topic: null });
  });
});
