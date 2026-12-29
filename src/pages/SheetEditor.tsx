import { useRef, useState } from "react";
import { toggleMarkAt } from "../domain/editWord";
import { spokenText } from "../domain/spokenText";
import type { Word } from "../domain/sheets";
import { NiqqudBar } from "../niqqud/NiqqudBar";
import { pickHebrew, primeOutput, speakOnce } from "../speech/speak";
import { useStore, wordsOf } from "../store";
import { allWordsLabel, hearWordLabel, moveWordLabel, pagesLabel, sheetNameLabel, sheetTitlePlaceholder, toDictationLabel, wordFieldLabel, wordPlaceholder } from "../ui/copy";

export function SheetEditor({ sheetId }: { sheetId: string }) {
  const store = useStore();
  const sheet = store.sheets.find((item) => item.id === sheetId) ?? null;
  const list = sheet ? wordsOf(store.words, sheet) : [];
  const [draft, setDraft] = useState("");
  const [title, setTitle] = useState(sheet?.title ?? "");
  const seenSheet = useRef(sheet?.id ?? "");
  const [selected, setSelected] = useState<{ id: string; index: number } | null>(null);
  const [recording, setRecording] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef(0);

  if (!store.ready) return <p className="status">רגע</p>;
  if (!sheet) {
    return (
      <section className="empty">
        <p>הדף לא נמצא.</p>
        <a className="button" href="#/sheets">
          {pagesLabel()}
        </a>
      </section>
    );
  }

  if (sheet && seenSheet.current !== sheet.id) {
    seenSheet.current = sheet.id;
    if (title !== sheet.title) setTitle(sheet.title);
  }

  const editing = sheet;

  function changeTitle(value: string) {
    setTitle(value);
    void store.updateSheet(editing.id, { title: value });
  }

  function changeDate(dictationDate: string) {
    void store.updateSheet(editing.id, { dictationDate });
  }

  async function add() {
    const text = draft.trim();
    if (!text) return;
    await store.addWord(sheet!.id, text);
    setDraft("");
  }

  function hear(word: Word) {
    if (recording) return;
    const loaded = window.speechSynthesis?.getVoices() ?? [];
    const voice = pickHebrew(loaded);
    if (loaded.length > 0 && !voice) {
      store.setNotice("במכשיר הזה אין קול עברי. אפשר להפעיל אותו בהגדרות, או להקליט את המילה.");
      return;
    }
    primeOutput();
    void speakOnce(spokenText(word.text), voice).then((ok) => {
      if (!ok) store.setNotice("הדפדפן חסם את הקול. לחצו שוב על השמע.");
    });
  }

  function mark(word: Word, kind: "vowel" | "dagesh" | "shin", value: string) {
    const index = selected?.id === word.id ? selected.index : 0;
    void store.updateWord(word.id, (current) => ({ ...current, text: toggleMarkAt(current.text, index, kind, value) }));
  }

  async function record(word: Word) {
    if (recording === word.id) {
      recorder.current?.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      store.setNotice("במכשיר הזה אי אפשר להקליט.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const media = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      media.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      media.onstop = () => {
        window.clearTimeout(timer.current);
        stream.getTracks().forEach((track) => track.stop());
        setRecording(null);
        recorder.current = null;
        const blob = new Blob(chunks, { type: media.mimeType || "audio/webm" });
        if (blob.size > 0) void store.saveRecording(word, blob);
      };
      recorder.current = media;
      setRecording(word.id);
      media.start();
      timer.current = window.setTimeout(() => media.stop(), 8000);
    } catch {
      store.setNotice("לא ניתנה הרשאה, והמילה נשארת.");
    }
  }

  return (
    <section className="editor">
      <a className="button primary" href={`#/practice/${sheet.id}`}>
        {toDictationLabel()}
      </a>
      <label>
        {sheetNameLabel()}
        <input value={title} onChange={(event) => changeTitle(event.target.value)} placeholder={sheetTitlePlaceholder()} />
      </label>
      <label>
        תאריך
        <input type="date" value={sheet.dictationDate} onChange={(event) => changeDate(event.target.value)} />
      </label>
      <ol className="words">
        {list.map((word, index) => (
          <li key={word.id}>
            <button
              type="button"
              className="word-text"
              onClick={() => setSelected({ id: word.id, index: selected?.id === word.id ? selected.index : 0 })}
            >
              {word.text}
            </button>
            {selected?.id === word.id ? (
              <NiqqudBar
                text={word.text}
                selected={selected.index}
                onSelect={(letter) => setSelected({ id: word.id, index: letter })}
                onToggle={(kind, value) => mark(word, kind, value)}
              />
            ) : null}
            <div className="word-actions">
              <button type="button" onClick={() => hear(word)}>
                {hearWordLabel()}
              </button>
              <div className="move-word">
                <span>{moveWordLabel()}</span>
                <button type="button" aria-label="למעלה" disabled={index === 0} onClick={() => void store.move(sheet.id, word.id, -1)}>
                  ↑
                </button>
                <button
                  type="button"
                  aria-label="למטה"
                  disabled={index === list.length - 1}
                  onClick={() => void store.move(sheet.id, word.id, 1)}
                >
                  ↓
                </button>
              </div>
              <button type="button" onClick={() => void store.deleteWord(word)}>
                מחק
              </button>
              <button type="button" onClick={() => void record(word)}>
                {recording === word.id ? "עצור" : word.audioId ? "הקלטה חדשה" : "הקלטה"}
              </button>
              {word.audioId ? (
                <button type="button" onClick={() => void store.clearRecording(word)}>
                  מחק הקלטה
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      <form
        className="add"
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <label>
          {wordFieldLabel()}
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={wordPlaceholder()} />
        </label>
        <button className="primary" type="submit">
          הוסף
        </button>
      </form>
      <a className="button" href={`#/sheet/${sheet.id}/words`}>
        {allWordsLabel()}
      </a>
      {confirmDelete ? (
        <div className="confirm">
          <p>למחוק את הדף ואת המילים שלו?</p>
          <button
            type="button"
            className="danger"
            onClick={() => {
              void store.deleteSheet(sheet.id).then(() => {
                window.location.hash = "#/sheets";
              });
            }}
          >
            כן, למחוק
          </button>
          <button type="button" onClick={() => setConfirmDelete(false)}>
            לא
          </button>
        </div>
      ) : (
        <button type="button" className="quiet" onClick={() => setConfirmDelete(true)}>
          מחיקת הדף
        </button>
      )}
    </section>
  );
}
