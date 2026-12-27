export function tokensFromOcr(text: string): string[] {
  return text
    .split(/\s+/)
    .map((token) => token.replace(/^[^\u05D0-\u05EA]+|[^\u05D0-\u05EA\u05B0-\u05C7]+$/gu, ""))
    .filter((token) => /[\u05D0-\u05EA]/.test(token));
}
