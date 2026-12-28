import { DeskScene } from "../ui/Desk";

const STEPS = [
  { n: "1", tone: "sky", title: "לשמוע", text: "לוחצים ושומעים את המילה. היא נשארת מוסתרת." },
  { n: "2", tone: "sun", title: "כותבים על הדף", text: "כותבים בעיפרון על נייר, כמו בכיתה." },
  { n: "3", tone: "paper", title: "תראה את המילה", text: "אחרי שכתבתם, רואים את כל המילה." },
  { n: "4", tone: "clay", title: "הבא", text: "עוברים למילה הבאה. שומעים אותה מחדש." },
];

export function Help() {
  return (
    <section className="help">
      <DeskScene />
      <h1>איך יושבים להכתבה</h1>
      <p className="lead">שומעים מילה אחת, כותבים אותה על נייר, ורק אחר כך מסתכלים.</p>
      <ol className="steps">
        {STEPS.map((step) => (
          <li key={step.n} className={step.tone}>
            <b>{step.n}</b>
            <strong>{step.title}</strong>
            <span>{step.text}</span>
          </li>
        ))}
      </ol>
      <article className="parent-card">
        <h2>ההורה מכין</h2>
        <p>כותבים את המילים של המורה. אפשר להוסיף ניקוד על אות, ואם הקול של הטלפון לא נכון — מקליטים את המילה.</p>
        <p>גיבוי שולח קובץ אחד. מביאים קובץ מוסיף דפים, ולא מוחק מה שכבר שמור.</p>
      </article>
      <p className="quiet-note">באייפון: קודם שתף, ואז הוספה למסך הבית. המילים נשמרות שם, במכשיר.</p>
      <a className="button primary" href="#/">
        לשמוע
      </a>
    </section>
  );
}
