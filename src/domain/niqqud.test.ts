import { describe, expect, it } from "vitest";
import { DAGESH, SHIN_DOT, SHIN_NAME, SIN_DOT, SIN_NAME, VOWELS, compose, hasNiqqud, placeMark, splitLetters, toggleDagesh, toggleShin, toggleVowel } from "./niqqud";

const PATAH = "\u05B7";
const QAMATS = "\u05B8";
const SHIN = SHIN_DOT;
const SIN = SIN_DOT;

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

  it("names shin and sin by the sound, not by the side of the dot", () => {
    expect(SHIN_NAME).toBe("שין");
    expect(SIN_NAME).toBe("סין");
  });

  it("never keeps two different vowels, including shuruk", () => {
    for (const first of VOWELS) {
      for (const second of VOWELS) {
        const after = placeMark("כ", placeMark("כ", "", "vowel", first), "vowel", second);
        expect(after).toBe(first === second ? "" : second);
      }
    }
    for (const vowel of VOWELS) {
      expect(placeMark("ו", placeMark("ו", "", "vowel", vowel), "dagesh", DAGESH)).toBe(DAGESH);
      expect(placeMark("ו", placeMark("ו", "", "dagesh", DAGESH), "vowel", vowel)).toBe(vowel);
    }
    expect(placeMark("ו", placeMark("ו", "", "dagesh", DAGESH), "dagesh", DAGESH)).toBe("");
  });

  it("keeps a begadkefat dagesh together with every vowel", () => {
    for (const letter of ["ב", "ג", "ד", "כ", "פ", "ת"]) {
      for (const vowel of VOWELS) {
        expect(placeMark(letter, placeMark(letter, "", "vowel", vowel), "dagesh", DAGESH)).toBe(vowel + DAGESH);
        expect(placeMark(letter, placeMark(letter, "", "dagesh", DAGESH), "vowel", vowel)).toBe(vowel + DAGESH);
        expect(placeMark(letter, vowel + DAGESH, "vowel", vowel)).toBe(DAGESH);
      }
    }
  });

  it("keeps shin or sin together with a vowel and a dagesh", () => {
    for (const vowel of VOWELS) {
      for (const dot of [SHIN, SIN]) {
        const withVowel = placeMark("ש", placeMark("ש", "", "vowel", vowel), "shin", dot);
        expect(withVowel).toBe(vowel + dot);
        expect(placeMark("ש", withVowel, "dagesh", DAGESH)).toBe(vowel + DAGESH + dot);
      }
    }
    expect(placeMark("ש", placeMark("ש", QAMATS + SHIN, "shin", SIN), "vowel", PATAH)).toBe(PATAH + SIN);
  });

  it("splits a word into letters and marks", () => {
    const letters = splitLetters("שָׁלוֹם");
    expect(letters.map((letter) => letter.base)).toEqual(["ש", "ל", "ו", "ם"]);
    expect(hasNiqqud("שָׁלוֹם")).toBe(true);
    expect(hasNiqqud("שלום")).toBe(false);
    expect(compose(letters)).toBe("שָׁלוֹם");
  });
});
