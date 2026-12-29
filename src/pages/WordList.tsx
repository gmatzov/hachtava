import { useRef } from "react";
import { useStore, wordsOf } from "../store";
import { sheetHeading } from "../ui/copy";

export function WordList({ sheetId }: { sheetId: string }) {
  const store = useStore();
  const sheet = store.sheets.find((item) => item.id === sheetId) ?? null;
  const text = useRef<HTMLPreElement>(null);
  if (!store.ready) return <p className="status">רגע</p>;
  if (!sheet) {
    return (
      <p className="empty">
        הדף לא נמצא. <a href="#/sheets">לדפים</a>
      </p>
    );
  }
  const lines = wordsOf(store.words, sheet);

  async function copy() {
    const value = lines.map((word) => word.text).join("\n");
    try {
      await navigator.clipboard.writeText(value);
      store.setNotice("הועתק.");
    } catch {
      const node = text.current;
      if (!node) return;
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }

  return (
    <section className="word-list">
      <a href={`#/sheet/${sheet.id}`}>חזרה לדף</a>
      <h2>{sheetHeading(sheet.title, sheet.dictationDate)}</h2>
      <pre ref={text}>{lines.map((word) => word.text).join("\n")}</pre>
      <button className="primary" type="button" onClick={() => void copy()}>
        העתקה
      </button>
    </section>
  );
}
