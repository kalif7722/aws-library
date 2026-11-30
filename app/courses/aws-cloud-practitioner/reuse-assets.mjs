import dea from "../aws-data-engineer-associate/visual-course.json" with {type:"json"};
import soa from "../aws-cloudops-engineer-associate/visual-course.json" with {type:"json"};

const owners = {"dea-c01": dea.modules, "soa-c03": soa.modules};
const crop = ({src,width,height}) => ({src,width,height});

/** Read the exact original course lesson, not a duplicate or same-numbered slide. */
export function resolveFoundationVisual(lesson, manifests = owners) {
  if (lesson.origin !== "reuse" || !lesson.source) return crop(lesson);
  const {course,module,lessonId} = lesson.source;
  if (!Object.hasOwn(owners, course) || !/^\d\d$/.test(module)) return crop(lesson);
  const modules = manifests[course]?.filter(item => item.id === module) ?? [];
  if (modules.length !== 1) return crop(lesson);
  const matches = modules[0].lessons.filter(item => item.id === lessonId);
  if (matches.length !== 1) return crop(lesson);
  const donor = matches[0];
  const prefix = `/course-visuals/${course}/module-${module}/`;
  if (!donor.src?.startsWith(prefix) || !/^[a-z0-9][a-z0-9_-]*\.webp$/.test(donor.src.slice(prefix.length)) ||
      (donor.origin && donor.origin !== "original") || !donor.width || !donor.height) return crop(lesson);
  return crop(donor);
}
