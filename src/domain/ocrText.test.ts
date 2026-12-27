import { describe, expect, it } from "vitest";
import { tokensFromOcr } from "./ocrText";

describe("tokensFromOcr", () => {
  it("keeps Hebrew words and their niqqud", () => {
    expect(tokensFromOcr("שָׁלוֹם\nסֵפֶר  123")).toEqual(["שָׁלוֹם", "סֵפֶר"]);
  });

  it("drops a line with no Hebrew letter", () => {
    expect(tokensFromOcr("hello 2026")).toEqual([]);
  });
});
