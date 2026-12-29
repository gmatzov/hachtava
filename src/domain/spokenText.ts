import { glyphs, type Glyph } from "./editWord";
import { DAGESH, orderMarks } from "./niqqud";

// An unpointed word stays with Carmit's dictionary reading.
// A vowel on the first ב, כ, or פ needs the inner dot, or כלב is said wrong.
// The dot stays on the letter the parent sees. Speech adds it only when a vowel is already there.

const VOWEL = /[\u05B0-\u05BB]/;
const INITIAL_STOP = new Set(["ב", "כ", "פ"]);

function carriesVowel(base: string, marks: string): boolean {
  if (VOWEL.test(marks)) return true;
  return base === "ו" && marks.includes(DAGESH);
}

function fullyPointed(letters: Array<Extract<Glyph, { type: "letter" }>>): boolean {
  return letters.slice(0, -1).every((letter, index) => {
    if (carriesVowel(letter.base, letter.marks)) return true;
    const next = letters[index + 1];
    return (next?.base === "ו" || next?.base === "י") && carriesVowel(next.base, next.marks);
  });
}

function withInitialDagesh(text: string): string {
  const parts = glyphs(text);
  const letters = parts.filter((glyph) => glyph.type === "letter");
  const first = letters[0];
  const pointed = letters.some((letter) => VOWEL.test(letter.marks));
  if (!pointed || !first || !INITIAL_STOP.has(first.base) || !VOWEL.test(first.marks) || first.marks.includes(DAGESH)) return text;
  let placed = false;
  return parts
    .map((glyph) => {
      if (glyph.type === "gap") return glyph.text;
      if (placed || glyph.base !== first.base || glyph.marks !== first.marks) return glyph.base + glyph.marks;
      placed = true;
      return glyph.base + orderMarks(glyph.marks + DAGESH);
    })
    .join("");
}

function speakWord(text: string): string {
  const parts = glyphs(text);
  const letters = parts.filter((glyph) => glyph.type === "letter");
  if (!letters.some((letter) => VOWEL.test(letter.marks) || letter.marks.length > 0)) return text;
  const spoken = fullyPointed(letters)
    ? text
    : parts
        .map((glyph) => {
          if (glyph.type === "gap") return glyph.text;
          const marks = Array.from(glyph.marks).filter((mark) => !VOWEL.test(mark)).join("");
          return glyph.base + marks;
        })
        .join("");
  return withInitialDagesh(spoken);
}

export function spokenText(text: string): string {
  return text
    .split(/(\s+)/)
    .map((part) => (part.trim() ? speakWord(part) : part))
    .join("");
}
