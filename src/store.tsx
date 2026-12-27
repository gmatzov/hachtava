import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { rekeyBackup, type Backup, type BackupAudio, parseBackup } from "./domain/backup";
import { moveWord, newestSheet, type Sheet, type Word } from "./domain/sheets";
import { loadAll, putAudio, putSheet, putWord, removeAudio, removeSheet, removeWord } from "./storage/db";

type Store = {
  ready: boolean;
  notice: string;
  sheets: Sheet[];
  words: Word[];
  audio: (id: string | null) => Blob | null;
  createSheet: () => Promise<string>;
  updateSheet: (sheet: Sheet) => Promise<void>;
  deleteSheet: (id: string) => Promise<void>;
  addWord: (sheetId: string, text: string) => Promise<void>;
  updateWord: (word: Word) => Promise<void>;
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

  useEffect(() => {
    void loadAll()
      .then((loaded) => {
        setSheets(loaded.sheets);
        setWords(loaded.words);
        setAudios(new Map(loaded.audios.map((audio) => [audio.id, audio.blob])));
        setReady(true);
      })
      .catch(() => {
        setNotice("לא נשמר");
        setReady(true);
      });
    void navigator.storage?.persist?.();
  }, []);

  const value = useMemo<Store>(() => {
    const audio = (id: string | null) => (id ? audios.get(id) ?? null : null);

    return {
      ready,
      notice,
      sheets,
      words,
      audio,
      setNotice,
      async createSheet() {
        const now = new Date().toISOString();
        const sheet: Sheet = {
          id: crypto.randomUUID(),
          title: "",
          dictationDate: today(),
          createdAt: now,
          updatedAt: now,
          wordIds: [],
        };
        await putSheet(sheet);
        setSheets((current) => [...current, sheet]);
        return sheet.id;
      },
      async updateSheet(sheet) {
        const parsed = dateFromTitle(sheet.title);
        const next = { ...sheet, dictationDate: parsed ?? sheet.dictationDate, updatedAt: new Date().toISOString() };
        await putSheet(next);
        setSheets((current) => current.map((item) => (item.id === next.id ? next : item)));
      },
      async deleteSheet(id) {
        const gone = words.filter((word) => word.sheetId === id);
        await Promise.all([
          removeSheet(id),
          ...gone.map((word) => removeWord(word.id)),
          ...gone.filter((word) => word.audioId).map((word) => removeAudio(word.audioId as string)),
        ]);
        setSheets((current) => current.filter((sheet) => sheet.id !== id));
        setWords((current) => current.filter((word) => word.sheetId !== id));
        setAudios((current) => {
          const next = new Map(current);
          for (const word of gone) if (word.audioId) next.delete(word.audioId);
          return next;
        });
      },
      async addWord(sheetId, text) {
        const sheet = sheets.find((item) => item.id === sheetId);
        if (!sheet || text.trim() === "") return;
        const word: Word = { id: crypto.randomUUID(), sheetId, text: text.trim(), audioId: null };
        const nextSheet = { ...sheet, wordIds: [...sheet.wordIds, word.id], updatedAt: new Date().toISOString() };
        await putWord(word);
        await putSheet(nextSheet);
        setWords((current) => [...current, word]);
        setSheets((current) => current.map((item) => (item.id === sheetId ? nextSheet : item)));
      },
      async updateWord(word) {
        await putWord(word);
        setWords((current) => current.map((item) => (item.id === word.id ? word : item)));
      },
      async move(sheetId, wordId, direction) {
        const sheet = sheets.find((item) => item.id === sheetId);
        if (!sheet) return;
        const nextSheet = { ...sheet, wordIds: moveWord(sheet.wordIds, wordId, direction), updatedAt: new Date().toISOString() };
        await putSheet(nextSheet);
        setSheets((current) => current.map((item) => (item.id === sheetId ? nextSheet : item)));
      },
      async deleteWord(word) {
        const sheet = sheets.find((item) => item.id === word.sheetId);
        await removeWord(word.id);
        if (word.audioId) await removeAudio(word.audioId);
        if (sheet) {
          const nextSheet = {
            ...sheet,
            wordIds: sheet.wordIds.filter((id) => id !== word.id),
            updatedAt: new Date().toISOString(),
          };
          await putSheet(nextSheet);
          setSheets((current) => current.map((item) => (item.id === sheet.id ? nextSheet : item)));
        }
        setWords((current) => current.filter((item) => item.id !== word.id));
        if (word.audioId) {
          setAudios((current) => {
            const next = new Map(current);
            next.delete(word.audioId as string);
            return next;
          });
        }
      },
      async saveRecording(word, blob) {
        const audioId = word.audioId ?? crypto.randomUUID();
        await putAudio({ id: audioId, blob });
        const next = { ...word, audioId };
        await putWord(next);
        setAudios((current) => new Map(current).set(audioId, blob));
        setWords((current) => current.map((item) => (item.id === word.id ? next : item)));
      },
      async clearRecording(word) {
        if (word.audioId) await removeAudio(word.audioId);
        const next = { ...word, audioId: null };
        await putWord(next);
        setWords((current) => current.map((item) => (item.id === word.id ? next : item)));
        if (word.audioId) {
          setAudios((current) => {
            const map = new Map(current);
            map.delete(word.audioId as string);
            return map;
          });
        }
      },
      async exportBackup() {
        const exported: BackupAudio[] = [];
        for (const [id, blob] of audios) {
          const bytes = new Uint8Array(await blob.arrayBuffer());
          exported.push({ id, type: blob.type || "audio/webm", base64: bytesToBase64(bytes) });
        }
        return { version: 1 as const, sheets, words, audios: exported };
      },
      async importBackup(text) {
        const parsed = parseBackup(text);
        if (!parsed) return false;
        const copy = rekeyBackup(parsed, () => crypto.randomUUID());
        for (const audio of copy.audios) await putAudio({ id: audio.id, blob: base64ToBlob(audio.base64, audio.type) });
        for (const word of copy.words) await putWord(word);
        for (const sheet of copy.sheets) await putSheet(sheet);
        setAudios((current) => {
          const next = new Map(current);
          for (const audio of copy.audios) next.set(audio.id, base64ToBlob(audio.base64, audio.type));
          return next;
        });
        setWords((current) => [...current, ...copy.words]);
        setSheets((current) => [...current, ...copy.sheets]);
        return true;
      },
    };
  }, [audios, notice, ready, sheets, words]);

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
