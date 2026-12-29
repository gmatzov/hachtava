import { describe, expect, it } from "vitest";
import { spokenText } from "./spokenText";

const SHEVA = "\u05B0";
const HATAF_PATAH = "\u05B2";
const HIRIQ = "\u05B4";
const TSERE = "\u05B5";
const SEGOL = "\u05B6";
const PATAH = "\u05B7";
const QAMATS = "\u05B8";
const HOLAM = "\u05B9";
const QUBUTS = "\u05BB";
const DAGESH = "\u05BC";
const SHIN = "\u05C1";

describe("spokenText", () => {
  it("speaks a qamats on het alone as the plain word, because that mark distorts the tav", () => {
    expect(spokenText(`ח${QAMATS}תול`)).toBe("חתול");
  });

  it("drops a vowel on tav when the word is not fully pointed, so the voice keeps the dictionary reading of חתול", () => {
    expect(spokenText(`חת${PATAH}ול`)).toBe("חתול");
    expect(spokenText(`חת${QAMATS}ול`)).toBe("חתול");
    expect(spokenText(`חת${HATAF_PATAH}ול`)).toBe("חתול");
    expect(spokenText(`חת${HIRIQ}ול`)).toBe("חתול");
    expect(spokenText(`חת${PATAH}${DAGESH}ול`)).toBe(`חת${DAGESH}ול`);
    expect(spokenText(`חת${DAGESH}${PATAH}ול`)).toBe(`חת${DAGESH}ול`);
  });

  it("keeps the full pointing of חתול, including a dagesh on tav and a shuruk", () => {
    const full = `ח${QAMATS}ת${DAGESH}ו${DAGESH}ל`;
    expect(spokenText(full)).toBe(full);
  });

  it("keeps a fully pointed word whose tav really has a vowel", () => {
    const matana = `מ${PATAH}ת${QAMATS}נ${QAMATS}ה`;
    const mitana = `מ${HIRIQ}ת${SHEVA}נ${SEGOL}ה`;
    expect(spokenText(matana)).toBe(matana);
    expect(spokenText(mitana)).toBe(mitana);
  });

  it("keeps vowels that separate one spelling into different words", () => {
    const ochel = `או${HOLAM}כ${TSERE}ל`;
    const uchel = `או${QUBUTS}כ${PATAH}ל`;
    expect(spokenText(ochel)).toBe(ochel);
    expect(spokenText(uchel)).toBe(uchel);
    expect(spokenText(`או${QUBUTS}כל`)).toBe("אוכל");
    expect(spokenText("חתול")).toBe("חתול");
    expect(spokenText("כלב")).toBe("כלב");
    expect(spokenText(`כ${SEGOL}ל${SEGOL}ב`)).toBe(`כ${SEGOL}${DAGESH}ל${SEGOL}ב`);
    expect(spokenText(`ס${TSERE}פ${SEGOL}ר`)).toBe(`ס${TSERE}פ${SEGOL}ר`);
  });

  it("cleans each word on its own and keeps a shin dot", () => {
    expect(spokenText(`חת${PATAH}ול קטן`)).toBe("חתול קטן");
    expect(spokenText(`ש${SHIN}ת${PATAH}`)).toBe(`ש${SHIN}ת`);
  });
});
