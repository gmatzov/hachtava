import { DAGESH, SHIN_DOT, SIN_DOT, VOWELS } from "../domain/niqqud";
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
        {VOWELS.map((vowel) => (
          <button key={vowel} type="button" onClick={() => onToggle("vowel", vowel)}>
            <b>{`א${vowel}`}</b>
            {NAMES[vowel]}
          </button>
        ))}
        <button type="button" onClick={() => onToggle("dagesh", DAGESH)}>
          <b>{`א${DAGESH}`}</b>
          דגש
        </button>
        {base === "ש" ? (
          <>
            <button type="button" onClick={() => onToggle("shin", SHIN_DOT)}>
              <b>{`ש${SHIN_DOT}`}</b>
              שין
            </button>
            <button type="button" onClick={() => onToggle("shin", SIN_DOT)}>
              <b>{`ש${SIN_DOT}`}</b>
              שין שמאלית
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
