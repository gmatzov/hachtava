export function hearLabel(heard: boolean): string {
  return heard ? "עוד פעם" : "תשמע";
}

export function practiceCount(index: number, length: number): string {
  return `מילה ${index + 1} מתוך ${length}`;
}

export function showDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${Number(day)}.${Number(month)}.${year}`;
}
