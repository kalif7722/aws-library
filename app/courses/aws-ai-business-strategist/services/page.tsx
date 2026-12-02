import Link from "next/link";
import CertificationCourse from "../../../components/CertificationCourse";
import { aiBusinessStrategistBadge } from "../../../components/portalCertificationAssets";
import { base, offerings, scope, tasks } from "../study-map";
import "../aib-study.css";

export const metadata = { title: "AIB-C01 AWS services reference" };

const serviceScope = [
  { title: "AI and machine learning", services: [offerings.bedrock.name, offerings.sagemaker.name] },
  { title: "Business intelligence", services: [offerings.quick.name] },
  { title: "Cost and procurement", services: [offerings.explorer.name, offerings.marketplace.name] },
  { title: "Related examples · AI governance and grounding", services: [
    "Amazon Bedrock Knowledge Bases", "Amazon SageMaker Clarify", "Amazon SageMaker Model Monitor",
  ] },
  { title: "Related examples · Data foundations", services: ["AWS Lake Formation", "Amazon DataZone", "AWS Glue"] },
];

export default function RelatedServices() {
  return <>
    <CertificationCourse
      code="AIB"
      level="Business"
      title="AI Business Strategist: AWS services reference"
      description="Explore AWS service guides for the exam scope and related examples taught in the course."
      scope={serviceScope}
      sourceUrl={scope}
      sourceLabel="AIB-C01 AWS guide and explicitly labeled course examples"
      badgeUrl={aiBusinessStrategistBadge}
      scopeNote="The first three categories contain services named in the AWS exam guide. Related examples connect course concepts to existing library guides."
    />
    <section className="aib-study" aria-labelledby="aib-resources">
      <h2 id="aib-resources">AWS frameworks and planning references</h2>
      <div className="aib-walks">
        {Object.entries(offerings).filter(([, item]) => !item.lookup).map(([key, item]) => (
          <article className="aib-task" key={key} id={key}>
            <h3>{item.name}</h3>
            <p>{item.role}</p>
            <div className="aib-links">
              <a href={item.link}>AWS reference</a>
              {tasks.filter(task => task.services.some(service => service === key)).map(task =>
                <Link key={task.id} href={`${base}/exam-objectives#task-${task.id}`}>Task {task.id} · {task.title}</Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  </>;
}
