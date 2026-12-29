import { glyphs, type Glyph } from "./editWord";

// Carmit reads an unpointed word from its dictionary, and it reads a fully pointed word.
// A partial mark, such as the qamats in חָתול, makes the tav sound distorted.
// The mark stays on the letter the child sees. Only the spoken text drops it.

const VOWEL = /[\u05B0-\u05BB]/;
const DAGESH = "\u05BC";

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

function speakWord(text: string): string {
  const parts = glyphs(text);
  const letters = parts.filter((glyph) => glyph.type === "letter");
  if (fullyPointed(letters)) return text;
  return parts
    .map((glyph) => {
      if (glyph.type === "gap") return glyph.text;
      const marks = Array.from(glyph.marks).filter((mark) => !VOWEL.test(mark)).join("");
      return glyph.base + marks;
    })
    .join("");
}

export function spokenText(text: string): string {
  return text
    .split(/(\s+)/)
    .map((part) => (part.trim() ? speakWord(part) : part))
    .join("");
}
