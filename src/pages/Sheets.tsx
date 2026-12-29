import { useState } from "react";
import { sortSheets } from "../domain/sheets";
import { useStore, wordsOf } from "../store";
import { BringFile } from "../ui/BringFile";
import {
  dictationLabel,
  editPageLabel,
  emptyPagesText,
  existingPagesLabel,
  exportFileLabel,
  fileNote,
  helpFileLink,
  newPageLabel,
  pagesLabel,
  pagesLead,
  sheetHeading,
  showDate,
  wordCountLabel,
} from "../ui/copy";
import { isIos, needsInstallHint } from "../ui/device";
import { fileHelpTitle } from "../ui/helpCopy";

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
      {showIosNote ? <p className="ios-note">באייפון: קודם שתף, ואז הוספה למסך הבית, ואז כותבים את המילים.</p> : null}
      <h1>{pagesLabel()}</h1>
      <p className="lead">{pagesLead()}</p>
      <button className="primary" type="button" onClick={() => void create()}>
        {newPageLabel()}
      </button>
      <article className="parent-card file-card">
        <h2>{fileHelpTitle()}</h2>
        <div className="pair">
          <button type="button" onClick={() => void share()}>
            {exportFileLabel()}
          </button>
          <BringFile />
        </div>
        <p>{fileNote()}</p>
        <a className="more-help" href="#/help/file">
          {helpFileLink()}
        </a>
      </article>
      <h2>{existingPagesLabel()}</h2>
      {sheets.length > 1 ? (
        <div className="pair" role="group" aria-label="סדר הדפים">
          <button type="button" className={mode === "date" ? "on" : ""} onClick={() => setMode("date")}>
            תאריך
          </button>
          <button type="button" className={mode === "name" ? "on" : ""} onClick={() => setMode("name")}>
            שם
          </button>
        </div>
      ) : null}
      {sheets.length === 0 ? <p className="status">{emptyPagesText()}</p> : null}
      <ul className="sheet-list">
        {sheets.map((sheet) => {
          const named = sheet.title.trim().length > 0;
          return (
            <li key={sheet.id} className="sheet-row">
              <p>
                <strong>{sheetHeading(sheet.title, sheet.dictationDate)}</strong>
                <span>{named ? `${showDate(sheet.dictationDate)} · ` : ""}{wordCountLabel(wordsOf(store.words, sheet).length)}</span>
              </p>
              <div className="pair">
                <a className="button" href={`#/practice/${sheet.id}`}>
                  {dictationLabel()}
                </a>
                <a className="button" href={`#/sheet/${sheet.id}`}>
                  {editPageLabel()}
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
