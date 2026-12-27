import { describe, expect, it } from "vitest";
import { parseBackup, rekeyBackup } from "./backup";

describe("backup", () => {
  it("rejects a file that is not a backup", () => {
    expect(parseBackup("לא")).toBeNull();
    expect(parseBackup('{"version":2,"sheets":[],"words":[]}')).toBeNull();
  });

  it("keeps the parent order and gives every imported row a new id", () => {
    const parsed = parseBackup(
      JSON.stringify({
        version: 1,
        sheets: [{ id: "s", title: "חיות", dictationDate: "2026-11-02", createdAt: "a", updatedAt: "a", wordIds: ["w1", "w2"] }],
        words: [
          { id: "w1", sheetId: "s", text: "אַרְיֵה", audioId: null },
          { id: "w2", sheetId: "s", text: "גָּמָל", audioId: "au" },
        ],
        audios: [{ id: "au", type: "audio/webm", base64: "YQ==" }],
      }),
    );
    expect(parsed).not.toBeNull();
    let n = 0;
    const copy = rekeyBackup(parsed!, () => `n${n++}`);
    expect(copy.sheets[0]?.wordIds).toEqual(["n1", "n2"]);
    expect(copy.words.map((word) => word.text)).toEqual(["אַרְיֵה", "גָּמָל"]);
    expect(copy.words[1]?.audioId).toBe("n3");
    expect(copy.sheets[0]?.id).not.toBe("s");
  });
});
