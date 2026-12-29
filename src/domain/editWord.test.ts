import { describe, expect, it } from "vitest";
import { glyphs, toggleMarkAt } from "./editWord";

const QAMATS = "\u05B8";
const DAGESH = "\u05BC";

describe("editWord", () => {
  it("adds a vowel to one letter and keeps spaces", () => {
    expect(toggleMarkAt("שלום עולם", 4, "vowel", QAMATS)).toBe(`שלום ע${QAMATS}ולם`);
  });

  it("replaces a vowel, stacks a dagesh, and removes the same vowel", () => {
    const marked = toggleMarkAt("כלב", 1, "vowel", QAMATS);
    expect(marked).toBe(`כ ל${QAMATS}ב`.replace(" ", ""));
    expect(toggleMarkAt(marked, 1, "dagesh", DAGESH)).toBe(`כל${QAMATS}${DAGESH}ב`);
    expect(toggleMarkAt(marked, 1, "vowel", QAMATS)).toBe("כלב");
  });

  it("puts mapiq only on a he that ends the word", () => {
    expect(toggleMarkAt("אהבה", 3, "dagesh", DAGESH)).toBe(`אהבה${DAGESH}`);
    expect(toggleMarkAt("אהבה", 1, "dagesh", DAGESH)).toBe("אהבה");
    expect(toggleMarkAt("לה בית", 1, "dagesh", DAGESH)).toBe(`לה${DAGESH} בית`);
  });

  it("splits letters without dropping the gap", () => {
    const gaps = glyphs("שלום עולם").flatMap((glyph) => (glyph.type === "gap" ? [glyph.text] : []));
    const letters = glyphs("שלום").flatMap((glyph) => (glyph.type === "letter" ? [glyph] : []));
    expect(gaps).toEqual([" "]);
    expect(letters).toHaveLength(4);
  });
});
