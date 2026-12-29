export type Route =
  | { screen: "practice"; sheetId: string | null }
  | { screen: "sheets" }
  | { screen: "editor"; sheetId: string }
  | { screen: "words"; sheetId: string }
  | { screen: "help"; topic: "file" | null };

export type Tab = "practice" | "sheets" | "help";

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#/, "").split("/").filter(Boolean);
  if (parts[0] === "help") return { screen: "help", topic: parts[1] === "file" ? "file" : null };
  if (parts[0] === "sheets") return { screen: "sheets" };
  if (parts[0] === "sheet" && parts[1] && parts[2] === "words") return { screen: "words", sheetId: decodeURIComponent(parts[1]) };
  if (parts[0] === "sheet" && parts[1]) return { screen: "editor", sheetId: decodeURIComponent(parts[1]) };
  if (parts[0] === "practice" && parts[1]) return { screen: "practice", sheetId: decodeURIComponent(parts[1]) };
  return { screen: "practice", sheetId: null };
}

export function tabOf(route: Route): Tab {
  if (route.screen === "help") return "help";
  if (route.screen === "practice") return "practice";
  return "sheets";
}

export function dictationHref(route: Route): string {
  if ("sheetId" in route && route.sheetId) return `#/practice/${route.sheetId}`;
  return "#/";
}
