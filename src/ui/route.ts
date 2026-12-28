export type Route =
  | { screen: "practice"; sheetId: string | null }
  | { screen: "sheets" }
  | { screen: "editor"; sheetId: string }
  | { screen: "words"; sheetId: string }
  | { screen: "help" };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#/, "").split("/").filter(Boolean);
  if (parts[0] === "help") return { screen: "help" };
  if (parts[0] === "sheets") return { screen: "sheets" };
  if (parts[0] === "sheet" && parts[1] && parts[2] === "words") return { screen: "words", sheetId: decodeURIComponent(parts[1]) };
  if (parts[0] === "sheet" && parts[1]) return { screen: "editor", sheetId: decodeURIComponent(parts[1]) };
  if (parts[0] === "practice" && parts[1]) return { screen: "practice", sheetId: decodeURIComponent(parts[1]) };
  return { screen: "practice", sheetId: null };
}
