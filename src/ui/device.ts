export function needsInstallHint(input: { ios: boolean; standalone: boolean }): boolean {
  return input.ios && !input.standalone;
}

export function rejectLargeFile(bytes: number): string | null {
  if (bytes > 20 * 1024 * 1024) return "הקובץ גדול מדי. אפשר עד 20 מגה־בייט.";
  return null;
}

export function isIos(userAgent: string): boolean {
  return /iphone|ipad|ipod/i.test(userAgent);
}
