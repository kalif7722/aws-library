import type { Metadata } from "next";
import Link from "next/link";
import CertificationCourse from "../../components/CertificationCourse";
import AwsExamTaskGuide from "../../components/AwsExamTaskGuide";
import { machineLearningGuide } from "../../components/AwsNewExamGuides";
import { mlaScope } from "../../course-data-extra";
import { base, examGuide, totalLessons } from "./study-map";
import "../azure-az-305/az305-visual.css";

export const metadata: Metadata = {
  title: "AWS Certified Machine Learning Engineer – Associate (MLA-C02)",
  description: "Study the MLA-C02 visual lessons by module and find the current AWS exam guide.",
};

export default function Course() {
  return <>
    <section className="cloudops-visual" aria-labelledby="mla-c02-resources">
      <header className="cloudops-header">
        <p className="cloudops-eyebrow">AWS · MLA-C02</p>
        <h2 id="mla-c02-resources">MLA-C02 visual course resources</h2>
        <p>{totalLessons} visual lessons are available now. Modules and lessons still in preparation are marked in the learning path.</p>
      </header>
      <nav className="cloudops-adjacent" aria-label="MLA-C02 resources">
        <Link href={base + "/visual"}>Browse all MLA-C02 modules</Link>
        <a href={examGuide}>Official AWS MLA-C02 exam guide</a>
      </nav>
    </section>
    <section aria-labelledby="mla-c01-legacy" id="mla-c01-reference">
      <h2 id="mla-c01-legacy">Earlier MLA-C01 study references</h2>
      <AwsExamTaskGuide guide={machineLearningGuide} scopeServices={mlaScope.flatMap(category=>category.services)}/>
      <CertificationCourse code="MLA" level="Associate" title="AWS Certified Machine Learning Engineer – Associate"
        description="Legacy reference for the earlier MLA-C01 exam scope."
        scope={mlaScope} sourceUrl="https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-01/mla-01-in-scope-services.html"
        sourceLabel="Earlier AWS MLA-C01 service scope" scopeNote="This service list covers MLA-C01. Use the MLA-C02 guide above for the current visual learning path."/>
    </section>
  </>;
}
