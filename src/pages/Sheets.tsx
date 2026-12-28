import { useRef, useState } from "react";
import { sortSheets } from "../domain/sheets";
import { useStore, wordsOf } from "../store";
import { showDate } from "../ui/copy";
import { rejectLargeFile } from "../ui/device";

export function Sheets() {
  const store = useStore();
  const [mode, setMode] = useState<"date" | "name">("date");
  const file = useRef<HTMLInputElement>(null);
  const sheets = sortSheets(store.sheets, mode);

  async function create() {
    const id = await store.createSheet();
    if (id) window.location.hash = `#/sheet/${id}`;
  }

  async function share() {
    const backup = await store.exportBackup();
    const blob = new Blob([JSON.stringify(backup)], { type: "application/json" });
    const shared = new File([blob], "hachtava.json", { type: "application/json" });
    if (navigator.canShare?.({ files: [shared] })) {
      try {
        await navigator.share({ files: [shared], title: "הכתבה" });
        return;
      } catch {
        return;
      }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hachtava.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function incoming(chosen: File | undefined) {
    if (!chosen) return;
    const tooBig = rejectLargeFile(chosen.size);
    if (tooBig) {
      store.setNotice(tooBig);
      return;
    }
    const text = await chosen.text();
    const ok = await store.importBackup(text);
    store.setNotice(ok ? "הדפים נוספו." : "הקובץ לא גיבוי, ושום דף לא משתנה.");
  }

  if (!store.ready) return <p className="status">רגע</p>;

  return (
    <section className="sheets">
      <div className="toolbar">
        <a className="button primary" href="#/">
          תרגול
        </a>
        <button type="button" onClick={() => void create()}>
          דף חדש
        </button>
      </div>
      <div className="pair" role="group" aria-label="סדר הדפים">
        <button type="button" className={mode === "date" ? "on" : ""} onClick={() => setMode("date")}>
          תאריך
        </button>
        <button type="button" className={mode === "name" ? "on" : ""} onClick={() => setMode("name")}>
          שם
        </button>
      </div>
      {sheets.length === 0 ? <p className="prompt">עוד אין דפים. דף חדש מתחיל רשימה.</p> : null}
      <ul className="sheet-list">
        {sheets.map((sheet) => (
          <li key={sheet.id}>
            <a href={`#/sheet/${sheet.id}`}>
              <strong>{sheet.title.trim() || "בלי שם"}</strong>
              <span>
                {showDate(sheet.dictationDate)} · {wordsOf(store.words, sheet).length} מילים
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="pair">
        <button type="button" onClick={() => void share()}>
          גיבוי
        </button>
        <button type="button" onClick={() => file.current?.click()}>
          ייבוא
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => {
            void incoming(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
    </section>
  );
}
