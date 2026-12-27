let currentAudio: HTMLAudioElement | null = null;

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

export function stopSound(): void {
  window.speechSynthesis?.cancel();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

export function speakOnce(text: string, voice: SpeechSynthesisVoice | null): Promise<void> {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve();
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "he-IL";
  utterance.rate = 0.82;
  if (voice) utterance.voice = voice;
  return new Promise((resolve) => {
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    synth.speak(utterance);
    synth.resume();
  });
}

export function playBlob(blob: Blob): Promise<void> {
  stopSound();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  currentAudio = audio;
  return new Promise((resolve) => {
    const finish = () => {
      URL.revokeObjectURL(url);
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onended = finish;
    audio.onerror = finish;
    void audio.play().catch(finish);
  });
}
