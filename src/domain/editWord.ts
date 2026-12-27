import { toggleDagesh, toggleShin, toggleVowel } from "./niqqud";

const LETTER = /[\u05D0-\u05EA]/;
const MARK = /[\u0591-\u05C7]/;

export type Glyph =
  | { type: "letter"; index: number; base: string; marks: string }
  | { type: "gap"; text: string };

export function glyphs(text: string): Glyph[] {
  const result: Glyph[] = [];
  const chars = Array.from(text);
  let index = 0;
  let gap = "";
  const flush = () => {
    if (!gap) return;
    result.push({ type: "gap", text: gap });
    gap = "";
  };
  for (let cursor = 0; cursor < chars.length; cursor += 1) {
    const char = chars[cursor] ?? "";
    if (LETTER.test(char)) {
      flush();
      let marks = "";
      let markCursor = cursor + 1;
      while (markCursor < chars.length && MARK.test(chars[markCursor] ?? "")) {
        marks += chars[markCursor];
        markCursor += 1;
      }
      result.push({ type: "letter", index, base: char, marks });
      index += 1;
      cursor = markCursor - 1;
    } else if (!MARK.test(char)) {
      gap += char;
    }
  }
  flush();
  return result;
}

export function toggleMarkAt(
  text: string,
  letterIndex: number,
  kind: "vowel" | "dagesh" | "shin",
  value: string,
): string {
  return glyphs(text)
    .map((glyph) => {
      if (glyph.type === "gap") return glyph.text;
      if (glyph.index !== letterIndex) return glyph.base + glyph.marks;
      const marks =
        kind === "vowel" ? toggleVowel(glyph.marks, value) : kind === "dagesh" ? toggleDagesh(glyph.marks) : toggleShin(glyph.marks, value);
      return glyph.base + marks;
    })
    .join("");
}
