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
