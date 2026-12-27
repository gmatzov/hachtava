export type Practice = {
  index: number;
  length: number;
  revealed: boolean;
  speaking: boolean;
  pass: 0 | 1 | 2;
};

export function initialPractice(length: number): Practice {
  return { index: 0, length, revealed: false, speaking: false, pass: 0 };
}

export function startSpeak(state: Practice): Practice {
  if (state.speaking) return state;
  return { ...state, speaking: true, pass: 1 };
}

export function ended(state: Practice): { state: Practice; speakAgain: boolean } {
  if (state.pass === 1) return { state: { ...state, pass: 2 }, speakAgain: true };
  return { state: { ...state, speaking: false, pass: 0 }, speakAgain: false };
}

export function reveal(state: Practice): Practice {
  return { ...state, revealed: true };
}

export function hide(state: Practice): Practice {
  return { ...state, revealed: false };
}

export function go(state: Practice, delta: number): Practice {
  const index = Math.min(state.length - 1, Math.max(0, state.index + delta));
  return { ...state, index, revealed: false, speaking: false, pass: 0 };
}
