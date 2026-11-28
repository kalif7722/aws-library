import UnifiedCourseShell from "../components/UnifiedCourseShell";
import { getCoursePaths } from "./learning-paths";
export default function CoursesLayout({children}:{children:React.ReactNode}) {
 return <UnifiedCourseShell paths={getCoursePaths()}>{children}</UnifiedCourseShell>;
}
