import { useRef } from "react";
import { useStore } from "../store";
import { importFileLabel } from "./copy";
import { rejectLargeFile } from "./device";

export function BringFile({ prominent = false }: { prominent?: boolean }) {
  const store = useStore();
  const file = useRef<HTMLInputElement>(null);

  async function incoming(chosen: File | undefined) {
    if (!chosen) return;
    const tooBig = rejectLargeFile(chosen.size);
    if (tooBig) {
      store.setNotice(tooBig);
      return;
    }
    const text = await chosen.text();
    const ok = await store.importBackup(text);
    store.setNotice(ok ? "הדפים נוספו." : "הקובץ לא גיבוי, ושום דף לא משתנה.");
  }

  return (
    <>
      <button className={prominent ? "primary" : undefined} type="button" onClick={() => file.current?.click()}>
        {importFileLabel()}
      </button>
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          void incoming(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
    </>
  );
}
