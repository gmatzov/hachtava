export function hearLabel(): string {
  return "מתחילים לשמוע";
}

export function editReturnLabel(): string {
  return "חזרה לדף העריכה";
}

export function hearWordLabel(): string {
  return "השמע";
}

export function moveWordLabel(): string {
  return "הזז";
}

export function revealLabel(revealed: boolean): string {
  return revealed ? "תסתיר את המילה" : "תראה את המילה";
}

export function writePrompt(heard: boolean, last: boolean): string[] {
  return heard ? ["תִּכְתּוֹב עַל הַדַּף", last ? "סִיַּמְתָּ" : "אַחַר כָּךְ הַבָּא"] : ["תִּכְתּוֹב עַל הַדַּף"];
}

export function practiceCount(index: number, length: number): string {
  return `מילה ${index + 1} מתוך ${length}`;
}

export function showDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${Number(day)}.${Number(month)}.${year}`;
}

export function sheetHeading(title: string, iso: string): string {
  const name = title.trim();
  return name || showDate(iso);
}

export function dictationLabel(): string {
  return "הכתבה";
}

export function toDictationLabel(): string {
  return "להכתבה";
}

export function pagesLabel(): string {
  return "הדפים";
}

export function helpLabel(): string {
  return "הסבר";
}

export function pagesLead(): string {
  return "עורכים דף שכבר יש, או מעבירים קובץ.";
}

export function newPageLabel(): string {
  return "דף חדש";
}

export function exportFileLabel(): string {
  return "הוצאת קובץ";
}

export function importFileLabel(): string {
  return "הבאת קובץ";
}

export function fileNote(): string {
  return "הוצאה יוצרת קובץ אחד לשליחה, והבאה מוסיפה דפים בלי למחוק.";
}

export function existingPagesLabel(): string {
  return "דפים קיימים";
}

export function editPageLabel(): string {
  return "עריכה";
}

export function allWordsLabel(): string {
  return "כל המילים";
}

export function sheetNameLabel(): string {
  return "שם הדף";
}

export function wordFieldLabel(): string {
  return "מילה";
}

export function sheetTitlePlaceholder(): string {
  return "";
}

export function wordPlaceholder(): string {
  return "";
}

export function writeWordsLabel(): string {
  return "כותבים מילים";
}

export function emptyWordsTitle(): string {
  return "עוד אין מילים";
}

export function emptyWordsText(): string {
  return "כותבים את המילים בדף, או מביאים קובץ שמישהו שלח.";
}

export function emptyPagesText(): string {
  return "עוד אין דפים.";
}

export function helpFileLink(): string {
  return "הסבר על הקובץ";
}

export function helpBackLabel(): string {
  return "חזרה להסבר";
}

export function wordCountLabel(count: number): string {
  if (count === 1) return "מילה אחת";
  return `${count} מילים`;
}
