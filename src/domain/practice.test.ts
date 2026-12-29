import { describe, expect, it } from "vitest";
import { ended, go, hide, initialPractice, reveal, startSpeak } from "./practice";

describe("practice", () => {
  it("starts hidden on the first word", () => {
    expect(initialPractice(3)).toEqual({ index: 0, length: 3, revealed: false, speaking: false, pass: 0 });
  });

  it("does not reveal when speaking starts, and a second tap does nothing while it speaks", () => {
    const speaking = startSpeak(initialPractice(3));
    expect(speaking.revealed).toBe(false);
    expect(speaking.speaking).toBe(true);
    expect(speaking.pass).toBe(1);
    expect(startSpeak(speaking)).toBe(speaking);
  });

  it("asks for a second reading, then stops", () => {
    const first = ended(startSpeak(initialPractice(2)));
    expect(first.speakAgain).toBe(true);
    expect(first.state.pass).toBe(2);
    const second = ended(first.state);
    expect(second.speakAgain).toBe(false);
    expect(second.state.speaking).toBe(false);
  });

  it("shows the whole step and hides again on the next word", () => {
    const shown = reveal(initialPractice(3));
    expect(shown.revealed).toBe(true);
    const next = go(shown, 1);
    expect(next.index).toBe(1);
    expect(next.revealed).toBe(false);
    expect(next.speaking).toBe(false);
    expect(go(initialPractice(3), -1).index).toBe(0);
    expect(go(initialPractice(3), 1).index).toBe(1);
    expect(go({ ...initialPractice(3), index: 2 }, 1).index).toBe(2);
  });

  it("hides a word that was just shown", () => {
    expect(hide(reveal(initialPractice(2))).revealed).toBe(false);
  });
});
