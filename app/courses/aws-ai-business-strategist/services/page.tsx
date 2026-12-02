import Link from "next/link";
import { base, offerings, scope, tasks } from "../study-map";
import "../aib-study.css";

export const metadata = { title: "AIB-C01 related AWS services" };

export default function RelatedServices() {
  return <section className="aib-study" aria-labelledby="aib-services">
    <h2 id="aib-services">Related AWS services and resources</h2>
    <p>Use these AWS examples to connect business decisions to capabilities, responsibilities, and cost. The task associations are course study links.</p>
    <nav className="aib-links" aria-label="AWS service sources">
      <Link href="/services">AWS services library</Link><a href={scope}>Official AWS scope</a>
    </nav>
    <div className="aib-walks">
      {Object.entries(offerings).map(([key, item]) => <article className="aib-task" key={key} id={key}>
        <h3>{item.name}</h3>
        <p>{item.role}</p>
        <div className="aib-links">
          {item.lookup && <Link href={`/services?service=${encodeURIComponent(item.lookup)}`}>Open service guide</Link>}
          <a href={item.link}>AWS reference</a>
        </div>
        <p>Related tasks</p>
        <div className="aib-links">{tasks.filter(task => task.services.some(service => service === key)).map(task =>
          <Link key={task.id} href={`${base}/exam-objectives#task-${task.id}`}>{task.id} {task.title}</Link>
        )}</div>
      </article>)}
    </div>
  </section>;
}
