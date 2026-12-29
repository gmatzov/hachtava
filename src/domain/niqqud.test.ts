import { describe, expect, it } from "vitest";
import {
  DAGESH,
  DAGESH_LETTERS,
  HATAF_PATAH,
  HATAF_QAMATS,
  HATAF_SEGOL,
  SHIN_DOT,
  SHIN_NAME,
  SIN_DOT,
  SIN_NAME,
  VOWELS,
  compose,
  dotLabel,
  hasNiqqud,
  placeMark,
  splitLetters,
  toggleDagesh,
  toggleShin,
  toggleVowel,
  vowelLabel,
  vowelsFor,
} from "./niqqud";

const PATAH = "\u05B7";
const QAMATS = "\u05B8";
const HOLAM = "\u05B9";
const QUBUTS = "\u05BB";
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
    for (const vowel of VOWELS.filter((item) => item !== QUBUTS)) {
      expect(placeMark("ו", placeMark("ו", "", "vowel", vowel), "dagesh", DAGESH)).toBe(DAGESH);
      expect(placeMark("ו", placeMark("ו", "", "dagesh", DAGESH), "vowel", vowel)).toBe(vowel);
    }
    expect(placeMark("ו", "", "vowel", QUBUTS)).toBe("");
    expect(placeMark("ו", DAGESH, "vowel", QUBUTS)).toBe(DAGESH);
    expect(placeMark("ו", placeMark("ו", "", "dagesh", DAGESH), "dagesh", DAGESH)).toBe("");
  });

  it("calls the dot on vav holam male and the dot on every other letter holam haser", () => {
    expect(vowelLabel("ו", HOLAM)).toBe("חולם מלא");
    for (const letter of ["א", "ב", "ה", "ח", "כ", "ר", "ש", "ת", "ך"]) {
      expect(vowelLabel(letter, HOLAM)).toBe("חולם חסר");
    }
    expect(vowelsFor("ו")).not.toContain(QUBUTS);
    expect(vowelsFor("ו")).toContain(HOLAM);
    expect(vowelsFor("כ")).toContain(QUBUTS);
    expect(vowelsFor("א")).toEqual(expect.arrayContaining([HATAF_PATAH, HATAF_SEGOL, HATAF_QAMATS]));
    expect(vowelsFor("ר")).not.toContain(HATAF_PATAH);
    expect(placeMark("ה", QAMATS, "dagesh", DAGESH, true)).toBe(QAMATS + DAGESH);
    expect(placeMark("ה", QAMATS, "dagesh", DAGESH, false)).toBe(QAMATS);
  });

  it("gives a dagesh to every letter that can take one, and nowhere else", () => {
    const alphabet = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ", "ך", "ל", "מ", "ם", "נ", "ן", "ס", "ע", "פ", "ף", "צ", "ץ", "ק", "ר", "ש", "ת"];
    const labels = Object.fromEntries(alphabet.map((letter) => [letter, dotLabel(letter, letter === "ה")]));
    expect(labels).toEqual({
      א: null,
      ב: "דגש",
      ג: "דגש",
      ד: "דגש",
      ה: "מפיק",
      ו: "שורוק",
      ז: "דגש",
      ח: null,
      ט: "דגש",
      י: "דגש",
      כ: "דגש",
      ך: null,
      ל: "דגש",
      מ: "דגש",
      ם: null,
      נ: "דגש",
      ן: null,
      ס: "דגש",
      ע: null,
      פ: "דגש",
      ף: null,
      צ: "דגש",
      ץ: null,
      ק: "דגש",
      ר: null,
      ש: "דגש",
      ת: "דגש",
    });
    expect(dotLabel("ה", false)).toBeNull();
    for (const letter of DAGESH_LETTERS) {
      expect(placeMark(letter, PATAH, "dagesh", DAGESH)).toBe(PATAH + DAGESH);
    }
    for (const letter of ["א", "ח", "ע", "ר", "ך", "ם", "ן", "ף", "ץ"]) {
      expect(placeMark(letter, QAMATS, "dagesh", DAGESH)).toBe(QAMATS);
    }
  });

  it("keeps hataf on alef he het and ayin, and treats it as the one vowel", () => {
    for (const letter of ["א", "ה", "ח", "ע"]) {
      for (const hataf of [HATAF_PATAH, HATAF_SEGOL, HATAF_QAMATS]) {
        expect(placeMark(letter, QAMATS, "vowel", hataf)).toBe(hataf);
        expect(placeMark(letter, hataf, "vowel", PATAH)).toBe(PATAH);
      }
    }
    expect(placeMark("ב", "", "vowel", HATAF_PATAH)).toBe("");
    expect(placeMark("ר", QAMATS, "vowel", HATAF_SEGOL)).toBe(QAMATS);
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
