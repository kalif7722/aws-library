import type { Metadata } from "next";
import Link from "next/link";
import "../azure-az-305/az305-visual.css";
import { aiBusinessStrategistBadge } from "../../components/portalCertificationAssets";
import "./aib-study.css";
import curriculum from "./visual-course.json";

export const metadata: Metadata = {
  title: "AWS Certified AI Business Strategist (AIB-C01)",
  description: "Visual lessons on choosing AI solutions, proving value, governing risk and scaling adoption.",
};

const guide = "https://docs.aws.amazon.com/aws-certification/latest/ai-business-strategist-01/ai-business-strategist-01.html";
const intro = curriculum.modules[0].lessons[0];
const lessonCount = curriculum.modules.reduce((count, module) => count + module.lessons.length, 0);

export default function AiBusinessStrategistCourse() {
  return (
    <section className="cloudops-visual" id="course-materials" aria-labelledby="aib-course-title">
      <header className="cloudops-header aib-overview-header">
        <img src={aiBusinessStrategistBadge} alt="AWS Certified AI Business Strategist credential and Early Adopter badges" width={110} height={110} />
        <div>
        <p className="cloudops-eyebrow">AWS · AIB-C01</p>
        <h2 id="aib-course-title">AWS Certified AI Business Strategist</h2>
        <p>{curriculum.modules.length} modules · {lessonCount} visual lessons</p>
        <p>Learn to choose an AI solution, measure its business value, govern risk and decide when a pilot is ready to scale.</p>
              </div>
      </header>
      <Link className="cloudops-slide" href={`/courses/aws-ai-business-strategist/visual/module-00?lesson=${intro.id}`}>
        <img src={intro.src} alt={intro.title} width={intro.width} height={intro.height} loading="lazy" />
        <div><strong>Start with the course introduction</strong></div>
      </Link>
      <nav className="cloudops-adjacent" aria-label="Official exam resources">
        <Link href="/courses/aws-ai-business-strategist/exam-objectives">Exam objectives and walkthroughs</Link>
        <Link href="/courses/aws-ai-business-strategist/services">Related AWS services</Link>
        <a href={guide}>AWS exam guide</a>
        <a href="https://aws.amazon.com/certification/certified-ai-business-strategist/">AWS certification and training</a>
      </nav>
    </section>
  );
}
