import Link from "next/link";
import type { Metadata } from "next";
import "../azure-az-305/az305-visual.css";
import AzureCertificationCourse from "../../components/AzureCertificationCourse";
import { azureCourseByCode } from "../../azure-course-data";
import curriculum from "./visual-course.json";

export const metadata: Metadata = {
  title: "Microsoft Azure Administrator (AZ-104) Visual Course",
  description: "Learn to administer Microsoft Azure through 440 visual lessons and hands-on lab walkthroughs.",
};

export default function Course() {
  const cover = curriculum.modules[0].lessons[0];
  return <>
    <nav className="az305-visual-entry" aria-label="AZ-104 visual lessons">
      <Link href="/courses/azure-az-104/visual">Browse 18 modules, 440 core slides and four lab walkthroughs →</Link>
      <p><Link href={`/courses/azure-az-104/visual/module-00?lesson=${cover.id}`}>Open the course introduction</Link></p>
    </nav>
    <AzureCertificationCourse course={azureCourseByCode["AZ-104"]} />
  </>;
}
