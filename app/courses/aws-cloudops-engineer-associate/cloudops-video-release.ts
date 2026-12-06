import { createM09Resolver } from "./cloudops-m09-wiring";
import candidate from "./cloudops-m09-candidate-disabled.json";
import curriculum from "./visual-course.json";
import index from "./video-release-index.json";
import earlyIndex from "./video-release-early-index.json";
import lessonIndex from "./video-lesson-index.json";
const lessons: Record<string,Record<string,{title:string;lessonIds:string[]}>> = lessonIndex;
const origin = "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-03-reviewed-v1";
const early: Record<string, Record<string, (number | string)[]>> = earlyIndex;
const earlyOrigin = origin.replace(/2026-12-03-reviewed-v1$/, "2026-12-03-m01-m06-v1");
const records: Record<string, Record<string, (number | string)[]>> = { ...index, ...early };
const partNumber = /^\d{2}$/;
function legacyPart(moduleId: string, part: string) {
  if (!partNumber.test(moduleId) || !partNumber.test(part)) return;
  const sizes = records[moduleId]?.[part];
  if (!sizes || typeof sizes[0] !== "number" || typeof sizes[1] !== "number" || typeof sizes[2] !== "string") return;
  const stem = `${Object.hasOwn(early, moduleId) ? earlyOrigin : origin}/m${moduleId}-p${part}`;
  const matched=lessons[moduleId]?.[part];
  // Keep the existing lesson and query URLs; switch only this verified R2 pair.
  if (moduleId === "05" && part === "18") {
    const updated = origin.replace(/2026-12-03-reviewed-v1$/, "2026-12-05-verified-v1") + "/m05-r04";
    return {
      part,
      title: "How the Load Shifts When an Availability Zone Fails",
      lessonIds: ["soa03-05-016", "soa03-05-017"],
      video: updated + ".mp4",
      videoBytes: 7981347,
      captionOrigin: updated + ".en.vtt",
      captionBytes: 1659,
      captionHash: "e4f472d1148a0eb11460ddd9ee0264649bb38002e2c3c03174147b94fe1406e0",
      caption: `/api/cloudops-video?module=${moduleId}&part=${part}`,
    };
  }
  return { part, title: matched?.title ?? (typeof sizes[3] === "string" ? sizes[3] : `Video Part ${part}`), lessonIds:matched?.lessonIds??[], video: stem+".mp4", videoBytes: sizes[0], captionOrigin: stem+".en.vtt",
    captionBytes: sizes[1], captionHash: sizes[2], caption: `/api/cloudops-video?module=${moduleId}&part=${part}` };
}
function legacyParts(moduleId: string) {
  if (!partNumber.test(moduleId)) return [];
  return Object.keys(records[moduleId] || {}).sort().flatMap(part => {
    const row = legacyPart(moduleId, part);
    return row ? [row] : [];
  });
}

export type CloudOpsVideo = NonNullable<ReturnType<typeof legacyPart>> & { position?: number };
const resolver = createM09Resolver(candidate,
  legacyParts("09"),
  (curriculum.modules.find(m => m.id === "09")?.lessons ?? []).map(l => l.id),
);
export function cloudOpsPart(moduleId: string, part: string): CloudOpsVideo | undefined {
  return moduleId === "09" && resolver ? resolver.resolve(part) : legacyPart(moduleId, part);
}
export function cloudOpsParts(moduleId: string): CloudOpsVideo[] {
  return moduleId === "09" && resolver ? resolver.rows : legacyParts(moduleId);
}
export function cloudOpsPartAlternates(moduleId: string, part: string): CloudOpsVideo[] {
  return moduleId === "09" && resolver ? resolver.alternates(part) : [];
}

