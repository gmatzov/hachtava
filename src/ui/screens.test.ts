import { describe, expect, it } from "vitest";
import { fileHelpSteps, parentHelpText, practiceSteps } from "./helpCopy";
import { dictationHref, parseHash, tabOf } from "./route";
import {
  allWordsLabel,
  dictationLabel,
  editPageLabel,
  emptyPagesText,
  emptyWordsTitle,
  existingPagesLabel,
  exportFileLabel,
  fileNote,
  helpBackLabel,
  helpFileLink,
  helpLabel,
  importFileLabel,
  pagesLabel,
  sheetHeading,
  sheetTitlePlaceholder,
  toDictationLabel,
  wordCountLabel,
  wordPlaceholder,
} from "./copy";

describe("screen labels stay understandable", () => {
  it("names the three rooms a parent moves between", () => {
    expect(dictationLabel()).toBe("הכתבה");
    expect(toDictationLabel()).toBe("להכתבה");
    expect(pagesLabel()).toBe("הדפים");
    expect(helpLabel()).toBe("הסבר");
    expect(helpFileLink()).toBe("הסבר על הקובץ");
    expect(helpBackLabel()).toBe("חזרה להסבר");
  });

  it("keeps the file actions on the pages screen, and says import does not delete", () => {
    expect(exportFileLabel()).toBe("הוצאת קובץ");
    expect(importFileLabel()).toBe("הבאת קובץ");
    expect(fileNote()).toBe("הוצאה יוצרת קובץ אחד לשליחה, והבאה מוסיפה דפים בלי למחוק.");
    expect(existingPagesLabel()).toBe("דפים קיימים");
  });

  it("leaves the sheet name and the word box without a sample", () => {
    expect(sheetTitlePlaceholder()).toBe("");
    expect(wordPlaceholder()).toBe("");
    expect(allWordsLabel()).toBe("כל המילים");
  });

  it("shows a date when a page has no name", () => {
    expect(sheetHeading("", "2026-12-02")).toBe("2.12.2026");
    expect(sheetHeading("  ", "2026-12-02")).toBe("2.12.2026");
    expect(sheetHeading("חיות", "2026-12-02")).toBe("חיות");
    expect(wordCountLabel(1)).toBe("מילה אחת");
    expect(wordCountLabel(3)).toBe("3 מילים");
    expect(emptyPagesText()).toBe("עוד אין דפים.");
    expect(emptyWordsTitle()).toBe("עוד אין מילים");
    expect(editPageLabel()).toBe("עריכה");
  });

  it("explains the dictation first, and the file on its own screen", () => {
    expect(practiceSteps().map((step) => step.title)).toEqual(["לשמוע", "כותבים על הדף", "תראה את המילה", "הבא"]);
    expect(parentHelpText()).not.toContain("גיבוי");
    const file = fileHelpSteps().map((step) => step.text).join(" ");
    expect(file).toContain("וואטסאפ");
    expect(file).toContain("הבאת קובץ");
    expect(file).toContain("נשאר");
  });

  it("opens the file explanation inside help, and keeps editing under the pages tab", () => {
    expect(parseHash("#/help")).toEqual({ screen: "help", topic: null });
    expect(parseHash("#/help/file")).toEqual({ screen: "help", topic: "file" });
    expect(parseHash("#/help/other")).toEqual({ screen: "help", topic: null });
    expect(tabOf({ screen: "practice", sheetId: null })).toBe("practice");
    expect(tabOf({ screen: "editor", sheetId: "abc" })).toBe("sheets");
    expect(tabOf({ screen: "words", sheetId: "abc" })).toBe("sheets");
    expect(tabOf({ screen: "sheets" })).toBe("sheets");
    expect(tabOf({ screen: "help", topic: "file" })).toBe("help");
    expect(dictationHref({ screen: "editor", sheetId: "abc" })).toBe("#/practice/abc");
    expect(dictationHref({ screen: "sheets" })).toBe("#/");
    expect(dictationHref({ screen: "practice", sheetId: null })).toBe("#/");
  });
});
