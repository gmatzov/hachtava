import { useEffect, useState } from "react";
import { FileHelp, Help } from "./pages/Help";
import { Practice } from "./pages/Practice";
import { SheetEditor } from "./pages/SheetEditor";
import { Sheets } from "./pages/Sheets";
import { WordList } from "./pages/WordList";
import { StoreProvider, useStore } from "./store";
import { dictationLabel, helpLabel, pagesLabel } from "./ui/copy";
import { dictationHref, parseHash, tabOf, type Route } from "./ui/route";

function useRoute(): Route {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  return parseHash(hash);
}

function Frame() {
  const route = useRoute();
  const store = useStore();
  const tab = tabOf(route);

  return (
    <div className="shell">
      <header>
        <a className="brand" href={dictationHref(route)}>
          הַכְתָּבָה
        </a>
      </header>
      {store.notice ? (
        <p className="notice" role="status">
          {store.notice}
        </p>
      ) : null}
      {route.screen === "practice" ? <Practice sheetId={route.sheetId} /> : null}
      {route.screen === "sheets" ? <Sheets /> : null}
      {route.screen === "editor" ? <SheetEditor sheetId={route.sheetId} /> : null}
      {route.screen === "words" ? <WordList sheetId={route.sheetId} /> : null}
      {route.screen === "help" ? (route.topic === "file" ? <FileHelp /> : <Help />) : null}
      <nav className="tabbar" aria-label="מסכים">
        <a href={dictationHref(route)} className={tab === "practice" ? "on" : ""} aria-current={tab === "practice" ? "page" : undefined}>
          {dictationLabel()}
        </a>
        <a href="#/sheets" className={tab === "sheets" ? "on" : ""} aria-current={tab === "sheets" ? "page" : undefined}>
          {pagesLabel()}
        </a>
        <a href="#/help" className={tab === "help" ? "on" : ""} aria-current={tab === "help" ? "page" : undefined}>
          {helpLabel()}
        </a>
      </nav>
    </div>
  );
}

export function App() {
  return (
    <StoreProvider>
      <Frame />
    </StoreProvider>
  );
}
