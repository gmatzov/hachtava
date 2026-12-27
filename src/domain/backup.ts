import type { Sheet, Word } from "./sheets";

export type BackupAudio = { id: string; type: string; base64: string };

export type Backup = {
  version: 1;
  sheets: Sheet[];
  words: Word[];
  audios: BackupAudio[];
};

export function parseBackup(text: string): Backup | null {
  try {
    const data = JSON.parse(text) as Partial<Backup>;
    if (data.version !== 1 || !Array.isArray(data.sheets) || !Array.isArray(data.words)) return null;
    return { version: 1, sheets: data.sheets, words: data.words, audios: Array.isArray(data.audios) ? data.audios : [] };
  } catch {
    return null;
  }
}

export function rekeyBackup(backup: Backup, nextId: () => string): Backup {
  const sheets = new Map(backup.sheets.map((sheet) => [sheet.id, nextId()]));
  const words = new Map(backup.words.map((word) => [word.id, nextId()]));
  const audios = new Map(backup.audios.map((audio) => [audio.id, nextId()]));
  return {
    version: 1,
    sheets: backup.sheets.map((sheet) => ({
      ...sheet,
      id: sheets.get(sheet.id) ?? sheet.id,
      wordIds: sheet.wordIds.map((id) => words.get(id)).filter((id): id is string => Boolean(id)),
    })),
    words: backup.words.map((word) => ({
      ...word,
      id: words.get(word.id) ?? word.id,
      sheetId: sheets.get(word.sheetId) ?? word.sheetId,
      audioId: word.audioId ? audios.get(word.audioId) ?? null : null,
    })),
    audios: backup.audios.map((audio) => ({ ...audio, id: audios.get(audio.id) ?? audio.id })),
  };
}
