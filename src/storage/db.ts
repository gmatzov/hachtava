import { openDB, type DBSchema } from "idb";
import type { Sheet, Word } from "../domain/sheets";

export type AudioRow = { id: string; blob: Blob };

interface HachtavaDb extends DBSchema {
  sheets: { key: string; value: Sheet };
  words: { key: string; value: Word };
  audios: { key: string; value: AudioRow };
}

async function database() {
  return openDB<HachtavaDb>("hachtava", 1, {
    upgrade(db) {
      db.createObjectStore("sheets", { keyPath: "id" });
      db.createObjectStore("words", { keyPath: "id" });
      db.createObjectStore("audios", { keyPath: "id" });
    },
  });
}

export async function loadAll(): Promise<{ sheets: Sheet[]; words: Word[]; audios: AudioRow[] }> {
  const db = await database();
  const [sheets, words, audios] = await Promise.all([db.getAll("sheets"), db.getAll("words"), db.getAll("audios")]);
  return { sheets, words, audios };
}

export async function putSheet(sheet: Sheet): Promise<void> {
  await (await database()).put("sheets", sheet);
}

export async function putWord(word: Word): Promise<void> {
  await (await database()).put("words", word);
}

export async function putAudio(audio: AudioRow): Promise<void> {
  await (await database()).put("audios", audio);
}

export async function removeSheet(id: string): Promise<void> {
  await (await database()).delete("sheets", id);
}

export async function removeWord(id: string): Promise<void> {
  await (await database()).delete("words", id);
}

export async function removeAudio(id: string): Promise<void> {
  await (await database()).delete("audios", id);
}
