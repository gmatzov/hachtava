export const VOWELS = ["\u05B0", "\u05B4", "\u05B5", "\u05B6", "\u05B7", "\u05B8", "\u05B9", "\u05BB"] as const;
export const DAGESH = "\u05BC";
export const SHIN_DOT = "\u05C1";
export const SIN_DOT = "\u05C2";
export const SHIN_NAME = "שין";
export const SIN_NAME = "סין";

const VOWEL_SET = new Set<string>(VOWELS);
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

export function placeMark(base: string, marks: string, kind: "vowel" | "dagesh" | "shin", value: string): string {
  if (base === "ו" && kind === "dagesh") {
    if (Array.from(marks).includes(DAGESH)) return orderMarks(Array.from(marks).filter((mark) => mark !== DAGESH).join(""));
    const kept = Array.from(marks).filter((mark) => !VOWEL_SET.has(mark));
    kept.push(DAGESH);
    return orderMarks(kept.join(""));
  }
  if (base === "ו" && kind === "vowel") return toggleVowel(Array.from(marks).filter((mark) => mark !== DAGESH).join(""), value);
  if (kind === "vowel") return toggleVowel(marks, value);
  if (kind === "dagesh") return toggleDagesh(marks);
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
