import { DAGESH, SHIN_DOT, SHIN_NAME, SIN_DOT, SIN_NAME, VOWELS } from "../domain/niqqud";
import { glyphs } from "../domain/editWord";

const NAMES: Record<string, string> = {
  "\u05B0": "שוא",
  "\u05B4": "חיריק",
  "\u05B5": "צירי",
  "\u05B6": "סגול",
  "\u05B7": "פתח",
  "\u05B8": "קמץ",
  "\u05B9": "חולם",
  "\u05BB": "קובוץ",
};

export function NiqqudBar({
  text,
  selected,
  onSelect,
  onToggle,
}: {
  text: string;
  selected: number;
  onSelect: (index: number) => void;
  onToggle: (kind: "vowel" | "dagesh" | "shin", value: string) => void;
}) {
  const letters = glyphs(text);
  const current = letters.find((glyph) => glyph.type === "letter" && glyph.index === selected);
  const base = current?.type === "letter" ? current.base : "";
  const marks = current?.type === "letter" ? current.marks : "";
  const shown = base || "א";
  const dageshName = base === "ו" ? "שורוק" : "דגש";

  return (
    <div className="niqqud">
      <div className="letters">
        {letters.map((glyph, position) =>
          glyph.type === "gap" ? (
            <span key={`gap-${position}`}>{glyph.text}</span>
          ) : (
            <button
              key={glyph.index}
              type="button"
              className={glyph.index === selected ? "letter on" : "letter"}
              onClick={() => onSelect(glyph.index)}
            >
              {glyph.base + glyph.marks}
            </button>
          ),
        )}
      </div>
      <div className="marks">
        {base === "ש" ? (
          <>
            <button type="button" className={marks.includes(SHIN_DOT) ? "on" : undefined} aria-pressed={marks.includes(SHIN_DOT)} onClick={() => onToggle("shin", SHIN_DOT)}>
              <b>{`ש${SHIN_DOT}`}</b>
              {SHIN_NAME}
            </button>
            <button type="button" className={marks.includes(SIN_DOT) ? "on" : undefined} aria-pressed={marks.includes(SIN_DOT)} onClick={() => onToggle("shin", SIN_DOT)}>
              <b>{`ש${SIN_DOT}`}</b>
              {SIN_NAME}
            </button>
          </>
        ) : null}
        {VOWELS.map((vowel) => (
          <button key={vowel} type="button" className={marks.includes(vowel) ? "on" : undefined} aria-pressed={marks.includes(vowel)} onClick={() => onToggle("vowel", vowel)}>
            <b>{`${shown}${vowel}`}</b>
            {NAMES[vowel]}
          </button>
        ))}
        <button
          type="button"
          className={marks.includes(DAGESH) ? "on dot" : "dot"}
          aria-pressed={marks.includes(DAGESH)}
          onClick={() => onToggle("dagesh", DAGESH)}
        >
          <b>{`${base || "ב"}${DAGESH}`}</b>
          {dageshName}
        </button>
      </div>
    </div>
  );
}
