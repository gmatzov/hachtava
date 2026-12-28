import { describe, expect, it } from "vitest";
import { childRate, repeatGapMs, speakSteps } from "./speak";

describe("speakSteps", () => {
  it("speaks immediately when nothing else is playing", () => {
    expect(speakSteps(false)).toEqual(["speak"]);
  });

  it("clears a busy voice and speaks in the same tap", () => {
    expect(speakSteps(true)).toEqual(["pause", "cancel", "resume", "speak"]);
  });

  it("reads slowly enough for a child and leaves a quiet gap before the repeat", () => {
    expect(childRate).toBe(0.6);
    expect(repeatGapMs).toBe(1000);
  });
});
