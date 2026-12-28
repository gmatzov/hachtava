import { describe, expect, it } from "vitest";
import { speakSteps } from "./speak";

describe("speakSteps", () => {
  it("speaks immediately when nothing else is playing", () => {
    expect(speakSteps(false)).toEqual(["speak"]);
  });

  it("clears a busy voice and speaks in the same tap", () => {
    expect(speakSteps(true)).toEqual(["pause", "cancel", "resume", "speak"]);
  });
});
