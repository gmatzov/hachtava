import { describe, expect, it } from "vitest";
import { needsInstallHint, rejectLargeFile } from "./device";

describe("device hints", () => {
  it("asks an iPhone that is still in Safari to install before entering words", () => {
    expect(needsInstallHint({ ios: true, standalone: false })).toBe(true);
    expect(needsInstallHint({ ios: true, standalone: true })).toBe(false);
    expect(needsInstallHint({ ios: false, standalone: false })).toBe(false);
  });

  it("rejects a file above 20 megabytes", () => {
    expect(rejectLargeFile(20 * 1024 * 1024)).toBeNull();
    expect(rejectLargeFile(20 * 1024 * 1024 + 1)).toBe("הקובץ גדול מדי. אפשר עד 20 מגה־בייט.");
  });
});
