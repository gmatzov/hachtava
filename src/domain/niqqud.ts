export const VOWELS = ["\u05B0", "\u05B4", "\u05B5", "\u05B6", "\u05B7", "\u05B8", "\u05B9", "\u05BB"] as const;
export const HATAF_PATAH = "\u05B2";
export const HATAF_SEGOL = "\u05B1";
export const HATAF_QAMATS = "\u05B3";
export const DAGESH = "\u05BC";
export const SHIN_DOT = "\u05C1";
export const SIN_DOT = "\u05C2";
export const SHIN_NAME = "שין";
export const SIN_NAME = "סין";
export const DAGESH_LETTERS = new Set(["ב", "ג", "ד", "ז", "ט", "י", "כ", "ל", "מ", "נ", "ס", "פ", "צ", "ק", "ש", "ת"]);

const HOLAM = "\u05B9";
const QUBUTS = "\u05BB";
const HATAF = new Set([HATAF_PATAH, HATAF_SEGOL, HATAF_QAMATS]);
const GUTTURAL = new Set(["א", "ה", "ח", "ע"]);
const VOWEL_SET = new Set<string>([...VOWELS, ...HATAF]);
const VOWEL_NAMES: Record<string, string> = {
  "\u05B0": "שוא",
  "\u05B4": "חיריק",
  "\u05B5": "צירי",
  "\u05B6": "סגול",
  "\u05B7": "פתח",
  "\u05B8": "קמץ",
  "\u05BB": "קובוץ",
  [HATAF_PATAH]: "חטף פתח",
  [HATAF_SEGOL]: "חטף סגול",
  [HATAF_QAMATS]: "חטף קמץ",
};
const MARK = /[\u0591-\u05C7]/;

export type Letter = { base: string; marks: string };

function rank(mark: string): number {
  if (mark === SHIN_DOT || mark === SIN_DOT) return 3;
  if (mark === DAGESH) return 2;
  return 1;
}

export function orderMarks(marks: string): string {
  return Array.from(marks)
    .sort((a, b) => rank(a) - rank(b) || a.charCodeAt(0) - b.charCodeAt(0))
    .join("");
}

export function toggleVowel(marks: string, vowel: string): string {
  const kept = Array.from(marks).filter((mark) => !VOWEL_SET.has(mark));
  if (!Array.from(marks).includes(vowel)) kept.push(vowel);
  return orderMarks(kept.join(""));
}

export function toggleDagesh(marks: string): string {
  const without = Array.from(marks).filter((mark) => mark !== DAGESH);
  const next = Array.from(marks).includes(DAGESH) ? without : [...without, DAGESH];
  return orderMarks(next.join(""));
}

export function toggleShin(marks: string, dot: string): string {
  const kept = Array.from(marks).filter((mark) => mark !== SHIN_DOT && mark !== SIN_DOT);
  if (!Array.from(marks).includes(dot)) kept.push(dot);
  return orderMarks(kept.join(""));
}

export function vowelLabel(base: string, vowel: string): string {
  if (vowel === HOLAM) return base === "ו" ? "חולם מלא" : "חולם חסר";
  return VOWEL_NAMES[vowel] ?? "";
}

export function vowelsFor(base: string): string[] {
  const common = VOWELS.filter((vowel) => !(base === "ו" && vowel === QUBUTS));
  if (!GUTTURAL.has(base)) return [...common];
  return [...common, HATAF_PATAH, HATAF_SEGOL, HATAF_QAMATS];
}

export function dotLabel(base: string, wordFinal: boolean): "דגש" | "שורוק" | "מפיק" | null {
  if (base === "ו") return "שורוק";
  if (DAGESH_LETTERS.has(base)) return "דגש";
  if (base === "ה" && wordFinal) return "מפיק";
  return null;
}

export function placeMark(base: string, marks: string, kind: "vowel" | "dagesh" | "shin", value: string, wordFinal = false): string {
  if (kind === "vowel") {
    if (base === "ו" && value === QUBUTS) return marks;
    if (HATAF.has(value) && !GUTTURAL.has(base)) return marks;
    if (base === "ו") return toggleVowel(Array.from(marks).filter((mark) => mark !== DAGESH).join(""), value);
    return toggleVowel(marks, value);
  }
  if (kind === "dagesh") {
    if (base === "ו") {
      if (Array.from(marks).includes(DAGESH)) return orderMarks(Array.from(marks).filter((mark) => mark !== DAGESH).join(""));
      const kept = Array.from(marks).filter((mark) => !VOWEL_SET.has(mark));
      kept.push(DAGESH);
      return orderMarks(kept.join(""));
    }
    if (dotLabel(base, wordFinal) === "דגש" || dotLabel(base, wordFinal) === "מפיק") return toggleDagesh(marks);
    return marks;
  }
  return toggleShin(marks, value);
}

export function splitLetters(text: string): Letter[] {
  const letters: Letter[] = [];
  for (const char of text) {
    if (MARK.test(char) && letters.length > 0) letters[letters.length - 1].marks += char;
    else if (/[\u05D0-\u05EA]/.test(char)) letters.push({ base: char, marks: "" });
  }
  return letters;
}

export function compose(letters: Letter[]): string {
  return letters.map((letter) => letter.base + letter.marks).join("");
}

export function hasNiqqud(text: string): boolean {
  return /[\u05B0-\u05C7]/.test(text);
}
