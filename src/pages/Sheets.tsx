import { useState } from "react";
import { sortSheets } from "../domain/sheets";
import { useStore, wordsOf } from "../store";
import { BringFile } from "../ui/BringFile";
import { showDate } from "../ui/copy";
import { DeskScene } from "../ui/Desk";
import { isIos, needsInstallHint } from "../ui/device";

export function Sheets() {
  const store = useStore();
  const [mode, setMode] = useState<"date" | "name">("date");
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

  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  const showIosNote = needsInstallHint({
    ios: isIos(navigator.userAgent),
    standalone: window.matchMedia("(display-mode: standalone)").matches || Boolean(navigatorWithStandalone.standalone),
  });

  if (!store.ready) return <p className="status">רגע</p>;

  return (
    <section className="sheets">
      <DeskScene />
      {showIosNote ? <p className="ios-note">באייפון: קודם שתף, ואז הוספה למסך הבית, ואז כותבים את המילים.</p> : null}
      <button className="primary" type="button" onClick={() => void create()}>
        דף חדש
      </button>
      <div className="pair" role="group" aria-label="סדר הדפים">
        <button type="button" className={mode === "date" ? "on" : ""} onClick={() => setMode("date")}>
          תאריך
        </button>
        <button type="button" className={mode === "name" ? "on" : ""} onClick={() => setMode("name")}>
          שם
        </button>
      </div>
      {sheets.length === 0 ? <p className="lead">עוד אין דפים. דף חדש מתחיל רשימה, או שמביאים קובץ.</p> : null}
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
        <BringFile />
      </div>
    </section>
  );
}
