import { describe, expect, it } from "vitest";
import { compose, hasNiqqud, splitLetters, toggleDagesh, toggleShin, toggleVowel } from "./niqqud";

const PATAH = "\u05B7";
const QAMATS = "\u05B8";
const DAGESH = "\u05BC";
const SHIN = "\u05C1";
const SIN = "\u05C2";

describe("niqqud", () => {
  it("replaces a vowel and keeps a dagesh on top of it", () => {
    const withPatah = toggleVowel("", PATAH);
    const withQamats = toggleVowel(withPatah, QAMATS);
    expect(withQamats).toBe(QAMATS);
    expect(toggleDagesh(withQamats)).toBe(QAMATS + DAGESH);
  });

  it("toggles the same vowel off", () => {
    expect(toggleVowel(QAMATS, QAMATS)).toBe("");
  });

  it("lets shin and sin replace each other", () => {
    expect(toggleShin(toggleShin("", SHIN), SIN)).toBe(SIN);
  });

  it("keeps the vowel before the dagesh so the dot stays inside the letter", () => {
    expect(toggleVowel(DAGESH, QAMATS)).toBe(QAMATS + DAGESH);
    expect(toggleShin(QAMATS + DAGESH, SHIN)).toBe(QAMATS + DAGESH + SHIN);
  });

  it("splits a word into letters and marks", () => {
    const letters = splitLetters("שָׁלוֹם");
    expect(letters.map((letter) => letter.base)).toEqual(["ש", "ל", "ו", "ם"]);
    expect(hasNiqqud("שָׁלוֹם")).toBe(true);
    expect(hasNiqqud("שלום")).toBe(false);
    expect(compose(letters)).toBe("שָׁלוֹם");
  });
});
