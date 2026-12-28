import { useEffect, useRef, useState } from "react";
import { ended, go, initialPractice, reveal, startSpeak, type Practice as PracticeState } from "../domain/practice";
import { pickHebrew, loadVoices, playBlob, primeOutput, repeatGapMs, speakOnce, stopAudio, stopSound } from "../speech/speak";
import { openSheet, useStore, wordsOf } from "../store";
import { hearLabel, practiceCount, showDate, writePrompt } from "../ui/copy";

export function Practice({ sheetId }: { sheetId: string | null }) {
  const store = useStore();
  const sheet = sheetId ? store.sheets.find((item) => item.id === sheetId) ?? null : openSheet(store.sheets);
  const list = sheet ? wordsOf(store.words, sheet) : [];
  const [practice, setPractice] = useState<PracticeState>(() => initialPractice(list.length));
  const [guided, setGuided] = useState(false);
  const practiceRef = useRef(practice);
  const listRef = useRef(list);
  const run = useRef(0);
  practiceRef.current = practice;
  listRef.current = list;

  useEffect(() => {
    void loadVoices();
  }, []);

  useEffect(() => {
    const next = initialPractice(list.length);
    practiceRef.current = next;
    setPractice(next);
    setGuided(false);
    run.current += 1;
    stopSound();
  }, [sheet?.id, list.length]);

  function playTwice(index: number) {
    if (practiceRef.current.speaking) return;
    const word = listRef.current[index];
    if (!word) return;
    const token = ++run.current;
    const blob = store.audio(word.audioId);
    const loaded = window.speechSynthesis?.getVoices() ?? [];
    const voice = blob ? null : pickHebrew(loaded);
    if (!blob && loaded.length > 0 && !voice) {
      store.setNotice("במכשיר הזה אין קול עברי. אפשר להפעיל אותו בהגדרות, או להקליט את המילה.");
      return;
    }
    primeOutput();
    const started = startSpeak({ ...practiceRef.current, index, speaking: false });
    practiceRef.current = started;
    setPractice(started);
    const once = () => (blob ? playBlob(blob).then(() => true) : speakOnce(word.text, voice));
    void (async () => {
      const first = await once();
      if (token !== run.current) return;
      if (!first && !blob) {
        const stopped = { ...practiceRef.current, speaking: false, pass: 0 as const };
        practiceRef.current = stopped;
        setPractice(stopped);
        store.setNotice("הדפדפן חסם את הקול. לחצו השמעה שוב.");
        return;
      }
      const again = ended(practiceRef.current);
      practiceRef.current = again.state;
      setPractice(again.state);
      if (!again.speakAgain) return;
      await new Promise((resolve) => window.setTimeout(resolve, repeatGapMs));
      if (token !== run.current) return;
      const second = await once();
      if (token !== run.current) return;
      if (!second && !blob) {
        const stopped = { ...practiceRef.current, speaking: false, pass: 0 as const };
        practiceRef.current = stopped;
        setPractice(stopped);
        return;
      }
      const done = ended(practiceRef.current);
      practiceRef.current = done.state;
      setPractice(done.state);
      setGuided(true);
    })();
  }

  function move(delta: number) {
    const next = go(practiceRef.current, delta);
    if (next.index === practiceRef.current.index) return;
    run.current += 1;
    stopAudio();
    practiceRef.current = next;
    setPractice(next);
    setGuided(false);
    playTwice(next.index);
  }

  if (!store.ready) return <p className="status">רגע</p>;
  if (!sheet) {
    return (
      <section className="empty">
        <p>ההורה מכין דף.</p>
        <a className="button primary" href="#/sheets">
          להורה
        </a>
      </section>
    );
  }
  if (list.length === 0) {
    return (
      <section className="empty">
        <p>אין עדיין מילים.</p>
        <a className="button" href={`#/sheet/${sheet.id}`}>
          להורה
        </a>
      </section>
    );
  }

  const word = list[practice.index];
  const title = sheet.title.trim() || showDate(sheet.dictationDate);

  return (
    <section className="practice">
      <p className="count">
        {practiceCount(practice.index, list.length)}
        <span>{title}</span>
      </p>
      <div className="card" aria-live="polite">
        {word && practice.revealed ? (
          <p className="word">{word.text}</p>
        ) : (
          writePrompt(guided, practice.index >= list.length - 1).map((line) => (
            <p key={line} className={line.startsWith("תִּ") ? "prompt" : "after"}>
              {line}
            </p>
          ))
        )}
      </div>
      <div className="actions">
        <button className="primary" type="button" disabled={practice.speaking} onClick={() => void playTwice(practice.index)}>
          {hearLabel()}
        </button>
        <button className="secondary" type="button" onClick={() => setPractice((state) => reveal(state))}>
          תראה את המילה
        </button>
        <div className="pair">
          <button type="button" disabled={practice.index === 0} onClick={() => move(-1)}>
            הַקּוֹדֵם
          </button>
          <button type="button" disabled={practice.index >= list.length - 1} onClick={() => move(1)}>
            הַבָּא
          </button>
        </div>
      </div>
    </section>
  );
}
