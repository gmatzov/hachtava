import { helpBackLabel, helpFileLink, pagesLabel, toDictationLabel } from "../ui/copy";
import { DeskScene } from "../ui/Desk";
import { fileHelpLead, fileHelpSteps, fileHelpTitle, helpLead, helpTitle, parentHelpText, parentHelpTitle, practiceSteps } from "../ui/helpCopy";

export function Help() {
  return (
    <section className="help">
      <DeskScene />
      <h1>{helpTitle()}</h1>
      <p className="lead">{helpLead()}</p>
      <ol className="steps">
        {practiceSteps().map((step) => (
          <li key={step.n} className={step.tone}>
            <b>{step.n}</b>
            <strong>{step.title}</strong>
            <span>{step.text}</span>
          </li>
        ))}
      </ol>
      <article className="parent-card">
        <h2>{parentHelpTitle()}</h2>
        <p>{parentHelpText()}</p>
        <a className="more-help" href="#/help/file">
          {helpFileLink()}
        </a>
      </article>
      <p className="quiet-note">באייפון: קודם שתף, ואז הוספה למסך הבית. המילים נשמרות שם, במכשיר.</p>
      <a className="button primary" href="#/">
        {toDictationLabel()}
      </a>
    </section>
  );
}

export function FileHelp() {
  return (
    <section className="help">
      <a className="back" href="#/help">
        {helpBackLabel()}
      </a>
      <h1>{fileHelpTitle()}</h1>
      <p className="lead">{fileHelpLead()}</p>
      <ol className="steps">
        {fileHelpSteps().map((step, index) => (
          <li key={step.title} className={index === 0 ? "sky" : index === 1 ? "sun" : "paper"}>
            <b>{index + 1}</b>
            <strong>{step.title}</strong>
            <span>{step.text}</span>
          </li>
        ))}
      </ol>
      <a className="button" href="#/sheets">
        {pagesLabel()}
      </a>
    </section>
  );
}
