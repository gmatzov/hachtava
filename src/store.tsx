import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { rekeyBackup, type Backup, type BackupAudio, parseBackup } from "./domain/backup";
import { dateFromTitle } from "./domain/dateFromTitle";
import { moveWord, newestSheet, type Sheet, type Word } from "./domain/sheets";
import { loadAll, putAudio, putSheet, putWord, removeAudio, removeSheet, removeWord } from "./storage/db";

type Store = {
  ready: boolean;
  notice: string;
  sheets: Sheet[];
  words: Word[];
  audio: (id: string | null) => Blob | null;
  createSheet: () => Promise<string>;
  updateSheet: (id: string, patch: { title?: string; dictationDate?: string }) => Promise<void>;
  deleteSheet: (id: string) => Promise<void>;
  addWord: (sheetId: string, text: string) => Promise<void>;
  updateWord: (id: string, change: (word: Word) => Word) => Promise<void>;
  move: (sheetId: string, wordId: string, direction: -1 | 1) => Promise<void>;
  deleteWord: (word: Word) => Promise<void>;
  saveRecording: (word: Word, blob: Blob) => Promise<void>;
  clearRecording: (word: Word) => Promise<void>;
  exportBackup: () => Promise<Backup>;
  importBackup: (text: string) => Promise<boolean>;
  setNotice: (notice: string) => void;
};

const StoreContext = createContext<Store | null>(null);

function today(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBlob(base64: string, type: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type });
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [audios, setAudios] = useState<AudioRowMap>(new Map());
  const sheetsRef = useRef(sheets);
  const wordsRef = useRef(words);
  const audiosRef = useRef(audios);
  const queue = useRef(Promise.resolve());

  function enqueue<T>(work: () => Promise<T>): Promise<T> {
    const run = queue.current.then(work, work);
    queue.current = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  useEffect(() => {
    void loadAll()
      .then((loaded) => {
        sheetsRef.current = loaded.sheets;
        wordsRef.current = loaded.words;
        audiosRef.current = new Map(loaded.audios.map((audio) => [audio.id, audio.blob]));
        setSheets(sheetsRef.current);
        setWords(wordsRef.current);
        setAudios(audiosRef.current);
        setReady(true);
      })
      .catch(() => {
        setNotice("לא נשמר");
        setReady(true);
      });
    void navigator.storage?.persist?.();
  }, []);

  const value = useMemo<Store>(() => {
    const audio = (id: string | null) => (id ? audiosRef.current.get(id) ?? null : null);
    const keep = async (work: () => Promise<void>) => {
      try {
        await work();
      } catch {
        setNotice("לא נשמר");
      }
    };

    return {
      ready,
      notice,
      sheets,
      words,
      audio,
      setNotice,
      createSheet() {
        return enqueue(async () => {
          const now = new Date().toISOString();
          const sheet: Sheet = {
            id: crypto.randomUUID(),
            title: "",
            dictationDate: today(),
            createdAt: now,
            updatedAt: now,
            wordIds: [],
          };
          try {
            await putSheet(sheet);
          } catch {
            setNotice("לא נשמר");
            return "";
          }
          sheetsRef.current = [...sheetsRef.current, sheet];
          setSheets(sheetsRef.current);
          return sheet.id;
        });
      },
      updateSheet(id, patch) {
        return enqueue(() =>
          keep(async () => {
            const previous = sheetsRef.current.find((item) => item.id === id);
            if (!previous) return;
            const title = patch.title ?? previous.title;
            const parsed = patch.title !== undefined && title !== previous.title ? dateFromTitle(title) : null;
            const next = {
              ...previous,
              title,
              dictationDate: parsed ?? patch.dictationDate ?? previous.dictationDate,
              updatedAt: new Date().toISOString(),
            };
            await putSheet(next);
            sheetsRef.current = sheetsRef.current.map((item) => (item.id === next.id ? next : item));
            setSheets(sheetsRef.current);
          }),
        );
      },
      deleteSheet(id) {
        return enqueue(() =>
          keep(async () => {
            const gone = wordsRef.current.filter((word) => word.sheetId === id);
            await Promise.all([
              removeSheet(id),
              ...gone.map((word) => removeWord(word.id)),
              ...gone.filter((word) => word.audioId).map((word) => removeAudio(word.audioId as string)),
            ]);
            sheetsRef.current = sheetsRef.current.filter((sheet) => sheet.id !== id);
            wordsRef.current = wordsRef.current.filter((word) => word.sheetId !== id);
            const nextAudios = new Map(audiosRef.current);
            for (const word of gone) if (word.audioId) nextAudios.delete(word.audioId);
            audiosRef.current = nextAudios;
            setSheets(sheetsRef.current);
            setWords(wordsRef.current);
            setAudios(nextAudios);
          }),
        );
      },
      addWord(sheetId, text) {
        return enqueue(() =>
          keep(async () => {
            const sheet = sheetsRef.current.find((item) => item.id === sheetId);
            if (!sheet || text.trim() === "") return;
            const word: Word = { id: crypto.randomUUID(), sheetId, text: text.trim(), audioId: null };
            const nextSheet = { ...sheet, wordIds: [...sheet.wordIds, word.id], updatedAt: new Date().toISOString() };
            await putWord(word);
            await putSheet(nextSheet);
            wordsRef.current = [...wordsRef.current, word];
            sheetsRef.current = sheetsRef.current.map((item) => (item.id === sheetId ? nextSheet : item));
            setWords(wordsRef.current);
            setSheets(sheetsRef.current);
          }),
        );
      },
      updateWord(id, change) {
        return enqueue(() =>
          keep(async () => {
            const current = wordsRef.current.find((item) => item.id === id);
            if (!current) return;
            const next = change(current);
            await putWord(next);
            wordsRef.current = wordsRef.current.map((item) => (item.id === id ? next : item));
            setWords(wordsRef.current);
          }),
        );
      },
      move(sheetId, wordId, direction) {
        return enqueue(() =>
          keep(async () => {
            const sheet = sheetsRef.current.find((item) => item.id === sheetId);
            if (!sheet) return;
            const nextSheet = { ...sheet, wordIds: moveWord(sheet.wordIds, wordId, direction), updatedAt: new Date().toISOString() };
            await putSheet(nextSheet);
            sheetsRef.current = sheetsRef.current.map((item) => (item.id === sheetId ? nextSheet : item));
            setSheets(sheetsRef.current);
          }),
        );
      },
      deleteWord(word) {
        return enqueue(() =>
          keep(async () => {
            const sheet = sheetsRef.current.find((item) => item.id === word.sheetId);
            await removeWord(word.id);
            if (word.audioId) await removeAudio(word.audioId);
            if (sheet) {
              const nextSheet = {
                ...sheet,
                wordIds: sheet.wordIds.filter((item) => item !== word.id),
                updatedAt: new Date().toISOString(),
              };
              await putSheet(nextSheet);
              sheetsRef.current = sheetsRef.current.map((item) => (item.id === sheet.id ? nextSheet : item));
              setSheets(sheetsRef.current);
            }
            wordsRef.current = wordsRef.current.filter((item) => item.id !== word.id);
            setWords(wordsRef.current);
            if (word.audioId) {
              const nextAudios = new Map(audiosRef.current);
              nextAudios.delete(word.audioId);
              audiosRef.current = nextAudios;
              setAudios(nextAudios);
            }
          }),
        );
      },
      saveRecording(word, blob) {
        return enqueue(() =>
          keep(async () => {
            const latest = wordsRef.current.find((item) => item.id === word.id) ?? word;
            const audioId = latest.audioId ?? crypto.randomUUID();
            await putAudio({ id: audioId, blob });
            const next = { ...latest, audioId };
            await putWord(next);
            const nextAudios = new Map(audiosRef.current).set(audioId, blob);
            audiosRef.current = nextAudios;
            wordsRef.current = wordsRef.current.map((item) => (item.id === word.id ? next : item));
            setAudios(nextAudios);
            setWords(wordsRef.current);
          }),
        );
      },
      clearRecording(word) {
        return enqueue(() =>
          keep(async () => {
            if (word.audioId) await removeAudio(word.audioId);
            const next = { ...word, audioId: null };
            await putWord(next);
            wordsRef.current = wordsRef.current.map((item) => (item.id === word.id ? next : item));
            setWords(wordsRef.current);
            if (word.audioId) {
              const nextAudios = new Map(audiosRef.current);
              nextAudios.delete(word.audioId);
              audiosRef.current = nextAudios;
              setAudios(nextAudios);
            }
          }),
        );
      },
      async exportBackup() {
        const exported: BackupAudio[] = [];
        for (const [id, blob] of audiosRef.current) {
          const bytes = new Uint8Array(await blob.arrayBuffer());
          exported.push({ id, type: blob.type || "audio/webm", base64: bytesToBase64(bytes) });
        }
        return { version: 1 as const, sheets: sheetsRef.current, words: wordsRef.current, audios: exported };
      },
      importBackup(text) {
        return enqueue(async () => {
          const parsed = parseBackup(text);
          if (!parsed) return false;
          try {
            const copy = rekeyBackup(parsed, () => crypto.randomUUID());
            for (const audio of copy.audios) await putAudio({ id: audio.id, blob: base64ToBlob(audio.base64, audio.type) });
            for (const word of copy.words) await putWord(word);
            for (const sheet of copy.sheets) await putSheet(sheet);
            const nextAudios = new Map(audiosRef.current);
            for (const audio of copy.audios) nextAudios.set(audio.id, base64ToBlob(audio.base64, audio.type));
            audiosRef.current = nextAudios;
            wordsRef.current = [...wordsRef.current, ...copy.words];
            sheetsRef.current = [...sheetsRef.current, ...copy.sheets];
            setAudios(nextAudios);
            setWords(wordsRef.current);
            setSheets(sheetsRef.current);
            return true;
          } catch {
            setNotice("לא נשמר");
            return false;
          }
        });
      },
    };
  }, [notice, ready, sheets, words]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

type AudioRowMap = Map<string, Blob>;

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("missing store");
  return store;
}

export function wordsOf(words: Word[], sheet: Sheet): Word[] {
  const byId = new Map(words.map((word) => [word.id, word]));
  return sheet.wordIds.map((id) => byId.get(id)).filter((word): word is Word => Boolean(word));
}

export function openSheet(sheets: Sheet[]): Sheet | null {
  return newestSheet(sheets);
}
