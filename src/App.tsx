import { useEffect, useState } from "react";
import { Practice } from "./pages/Practice";
import { SheetEditor } from "./pages/SheetEditor";
import { Sheets } from "./pages/Sheets";
import { WordList } from "./pages/WordList";
import { StoreProvider, useStore } from "./store";
import { isIos, needsInstallHint } from "./ui/device";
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
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || Boolean(navigatorWithStandalone.standalone);
  const hint = needsInstallHint({ ios: isIos(navigator.userAgent), standalone });

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  return (
    <div className="shell">
      <header>
        <a className="brand" href="#/">
          הַכְתָּבָה
        </a>
        {route.screen === "practice" ? <a href="#/sheets">להורה</a> : <a href="#/">תרגול</a>}
      </header>
      {hint ? <p className="hint">קודם מוסיפים למסך הבית דרך שתף, ואז מכינים את המילים.</p> : null}
      {install ? (
        <button className="button" type="button" onClick={() => void install.prompt().then(() => setInstall(null))}>
          התקנה
        </button>
      ) : null}
      {store.notice ? (
        <p className="notice" role="status">
          {store.notice}
        </p>
      ) : null}
      {route.screen === "practice" ? <Practice sheetId={route.sheetId} /> : null}
      {route.screen === "sheets" ? <Sheets /> : null}
      {route.screen === "editor" ? <SheetEditor sheetId={route.sheetId} /> : null}
      {route.screen === "words" ? <WordList sheetId={route.sheetId} /> : null}
    </div>
  );
}

type InstallPrompt = Event & { prompt: () => Promise<void> };

export function App() {
  return (
    <StoreProvider>
      <Frame />
    </StoreProvider>
  );
}
