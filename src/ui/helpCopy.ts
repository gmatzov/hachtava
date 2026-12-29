export type HelpStep = { n: string; tone: string; title: string; text: string };

export function helpTitle(): string {
  return "איך יושבים להכתבה";
}

export function helpLead(): string {
  return "שומעים מילה אחת, כותבים אותה על נייר, ורק אחר כך מסתכלים.";
}

export function practiceSteps(): HelpStep[] {
  return [
    { n: "1", tone: "sky", title: "לשמוע", text: "לוחצים ושומעים את המילה. היא נשארת מוסתרת." },
    { n: "2", tone: "sun", title: "כותבים על הדף", text: "כותבים בעיפרון על נייר, כמו בכיתה." },
    { n: "3", tone: "paper", title: "תראה את המילה", text: "אחרי שכתבתם, רואים את כל המילה." },
    { n: "4", tone: "clay", title: "הבא", text: "עוברים למילה הבאה. שומעים אותה מחדש." },
  ];
}

export function parentHelpTitle(): string {
  return "ההורה כותב";
}

export function parentHelpText(): string {
  return "כותבים את המילים בדף. אפשר להוסיף ניקוד על אות, ואם הקול של הטלפון לא נכון — מקליטים את המילה.";
}

export function fileHelpTitle(): string {
  return "הקובץ";
}

export function fileHelpLead(): string {
  return "קובץ אחד מעביר את כל הדפים לטלפון אחר.";
}

export function fileHelpSteps(): { title: string; text: string }[] {
  return [
    {
      title: "מוציאים",
      text: "בדף הדפים לוחצים הוצאת קובץ. שולחים אותו, למשל בוואטסאפ, או שומרים אותו בטלפון.",
    },
    {
      title: "מביאים",
      text: "בטלפון השני נכנסים לדפים ולוחצים הבאת קובץ. בוחרים את הקובץ שהגיע.",
    },
    {
      title: "מה נשאר",
      text: "הדפים מהקובץ מתווספים. דף שכבר היה בטלפון נשאר.",
    },
  ];
}
