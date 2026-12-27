export type Sheet = {
  id: string;
  title: string;
  dictationDate: string;
  createdAt: string;
  updatedAt: string;
  wordIds: string[];
};

export type Word = {
  id: string;
  sheetId: string;
  text: string;
  audioId: string | null;
};

export function newestSheet(sheets: Sheet[]): Sheet | null {
  if (sheets.length === 0) return null;
  return [...sheets].sort(byNewest)[0];
}

export function sortSheets(sheets: Sheet[], mode: "date" | "name"): Sheet[] {
  const copy = [...sheets];
  if (mode === "name") return copy.sort((a, b) => a.title.localeCompare(b.title, "he"));
  return copy.sort(byNewest);
}

export function moveWord(ids: string[], id: string, direction: -1 | 1): string[] {
  const index = ids.indexOf(id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= ids.length) return ids;
  const next = ids.slice();
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

function byNewest(a: Sheet, b: Sheet): number {
  if (a.dictationDate !== b.dictationDate) return a.dictationDate < b.dictationDate ? 1 : -1;
  if (a.createdAt === b.createdAt) return 0;
  return a.createdAt < b.createdAt ? 1 : -1;
}
