import { useEffect, useState } from "react";
import { Help } from "./pages/Help";
import { Practice } from "./pages/Practice";
import { SheetEditor } from "./pages/SheetEditor";
import { Sheets } from "./pages/Sheets";
import { WordList } from "./pages/WordList";
import { StoreProvider, useStore } from "./store";
import { parseHash, type Route } from "./ui/route";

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

  return (
    <div className="shell">
      <header>
        <a className="brand" href="#/">
          הַכְתָּבָה
        </a>
        <nav>
          {route.screen === "practice" ? null : (
            <a href="#/">לשמוע</a>
          )}
          {route.screen === "help" ? null : (
            <a className="help" href="#/help">
              הסבר
            </a>
          )}
        </nav>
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
      {route.screen === "help" ? <Help /> : null}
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
