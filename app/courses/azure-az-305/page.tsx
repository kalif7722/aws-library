import Link from "next/link";
import "./az305-visual.css";
import AzureCertificationCourse from "../../components/AzureCertificationCourse";
import { azureCourseByCode } from "../../azure-course-data";

export default function Course() {
  return <>
    <nav className="az305-visual-entry" aria-label="AZ-305 visual lessons">
      <Link href="/courses/azure-az-305/visual">Open the AZ-305 visual lessons →</Link>
    </nav>
    <AzureCertificationCourse course={azureCourseByCode["AZ-305"]} />
  </>;
}

