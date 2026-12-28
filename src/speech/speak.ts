export const childRate = 0.6;
export const repeatGapMs = 1000;

let currentAudio: HTMLAudioElement | null = null;
let heldUtterance: SpeechSynthesisUtterance | null = null;
let outputContext: AudioContext | null = null;

export function speakSteps(busy: boolean): Array<"pause" | "cancel" | "resume" | "speak"> {
  return busy ? ["pause", "cancel", "resume", "speak"] : ["speak"];
}

export function primeOutput(): void {
  const Ctx = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  if (!outputContext) outputContext = new Ctx();
  void outputContext.resume();
  const buffer = outputContext.createBuffer(1, 1, 22050);
  const source = outputContext.createBufferSource();
  source.buffer = buffer;
  source.connect(outputContext.destination);
  source.start();
}

export function pickHebrew(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const hebrew = voices.filter((voice) => voice.lang.toLowerCase().replace("_", "-").startsWith("he"));
  return hebrew.find((voice) => voice.lang.toLowerCase().replace("_", "-") === "he-il") ?? hebrew[0] ?? null;
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !window.speechSynthesis) return Promise.resolve([]);
  const synth = window.speechSynthesis;
  const ready = synth.getVoices();
  if (ready.length > 0) return Promise.resolve(ready);
  return new Promise((resolve) => {
    const finish = () => resolve(synth.getVoices());
    synth.addEventListener("voiceschanged", finish, { once: true });
    window.setTimeout(finish, 600);
  });
}

export function stopAudio(): void {
  if (!currentAudio) return;
  currentAudio.pause();
  currentAudio = null;
}

export function stopSound(): void {
  window.speechSynthesis?.cancel();
  stopAudio();
}

export function speakOnce(text: string, voice: SpeechSynthesisVoice | null): Promise<boolean> {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve(false);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "he-IL";
  utterance.rate = childRate;
  utterance.volume = 1;
  if (voice) utterance.voice = voice;
  heldUtterance = utterance;
  const steps = speakSteps(synth.speaking || synth.pending);
  for (const step of steps) {
    if (step === "pause") synth.pause();
    else if (step === "cancel") synth.cancel();
    else if (step === "resume" && synth.paused) synth.resume();
    else if (step === "speak") synth.speak(utterance);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (heldUtterance === utterance) heldUtterance = null;
      resolve(ok);
    };
    let began = false;
    utterance.onstart = () => {
      began = true;
    };
    utterance.onend = () => finish(true);
    utterance.onerror = (event) => finish(event.error === "interrupted");
    window.setTimeout(() => finish(began), 8000);
  });
}

export function playBlob(blob: Blob): Promise<void> {
  stopSound();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  currentAudio = audio;
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onended = finish;
    audio.onpause = finish;
    audio.onerror = finish;
    void audio.play().catch(finish);
  });
}
