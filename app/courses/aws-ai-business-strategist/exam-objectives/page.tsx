import Link from "next/link";
import { base, domains, guide, offeringAnchor, offerings, tasks } from "../study-map";
import curriculum from "../visual-course.json";
import "../aib-study.css";

export const metadata = { title: "AIB-C01 exam objectives and walkthroughs" };
const weights = [24, 28, 24, 24];

export default function ExamObjectives() {
  return <section className="aib-study" aria-labelledby="aib-objectives">
    <h2 id="aib-objectives">Exam objectives and walkthroughs</h2>
    <p>Explore the four AWS exam domains. Each task links to a course module and includes a primary decision and a secondary scenario.</p>
    <nav className="aib-links" aria-label="AIB-C01 exam domains">
      {domains.map((name, index) => <a key={name} href={`#domain-${index + 1}`}>Domain {index + 1} · {weights[index]}%</a>)}
    </nav>
    {domains.map((name, index) => {
      const number = index + 1;
      return <section className="aib-domain" key={name} id={`domain-${number}`}>
        <h3>{number}. {name} <small>{weights[index]}%</small></h3>
        <p><a href={guide + `ai-business-strategist-01-domain${number}.html`}>Official AWS domain guide</a></p>
        {tasks.filter(({ id }) => id.startsWith(`${number}.`)).map(task => (
          <article className="aib-task" id={`task-${task.id}`} key={task.id}>
            <h4>{task.id} {task.title}</h4>
            <p><Link href={`${base}/visual/module-${task.module}`}>Module {task.module} · {curriculum.modules.find(module => module.id === task.module)?.title}</Link></p>
            <div className="aib-links" aria-label="Related AWS offerings">
              {task.services.map(key => <Link key={key} href={`${base}/services#${offeringAnchor(key)}`}>{offerings[key].name}</Link>)}
            </div>
            <div className="aib-walks">{(["primary", "secondary"] as const).map(kind => {
              const [title, scenario, steps, evidence] = task[kind];
              const type = kind === "primary" ? "Primary" : "Secondary";
              const src = `/course-visuals/aib-c01/walkthroughs/task-${task.id.replace(".", "-")}-${kind}.webp`;
              return <article key={kind} className="aib-walk">
                <h5>{type} walkthrough · {title}</h5>
                <a href={src} target="_blank" rel="noreferrer">
                  <img src={src} alt={`${type} walkthrough for Task ${task.id}`} width={3840} height={2160} loading="lazy" />
                  Open full-size infographic
                </a>
                <details>
                  <summary>Read the scenario and steps</summary>
                  <p><b>Illustrative scenario.</b> {scenario}</p>
                  <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
                  <p><b>Verify.</b> {evidence}</p>
                </details>
              </article>;
            })}</div>
          </article>
        ))}
      </section>;
    })}
  </section>;
}
