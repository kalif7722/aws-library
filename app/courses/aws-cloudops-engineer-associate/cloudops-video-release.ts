import index from "./video-release-index.json";
import earlyIndex from "./video-release-early-index.json";
import lessonIndex from "./video-lesson-index.json";
const lessons: Record<string,Record<string,{title:string;lessonIds:string[]}>> = lessonIndex;
const origin = "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-03-reviewed-v1";
const early: Record<string, Record<string, (number | string)[]>> = earlyIndex;
const earlyOrigin = origin.replace(/2026-12-03-reviewed-v1$/, "2026-12-03-m01-m06-v1");
const records: Record<string, Record<string, (number | string)[]>> = { ...index, ...early };
const partNumber = /^\d{2}$/;
export function cloudOpsPart(moduleId: string, part: string) {
  if (!partNumber.test(moduleId) || !partNumber.test(part)) return;
  const sizes = records[moduleId]?.[part];
  if (!sizes || typeof sizes[0] !== "number" || typeof sizes[1] !== "number" || typeof sizes[2] !== "string") return;
  const stem = `${Object.hasOwn(early, moduleId) ? earlyOrigin : origin}/m${moduleId}-p${part}`;
  const matched=lessons[moduleId]?.[part];
  return { part, title: matched?.title ?? (typeof sizes[3] === "string" ? sizes[3] : `Video Part ${part}`), lessonIds:matched?.lessonIds??[], video: stem+".mp4", videoBytes: sizes[0], captionOrigin: stem+".en.vtt",
    captionBytes: sizes[1], captionHash: sizes[2], caption: `/api/cloudops-video?module=${moduleId}&part=${part}` };
}
export function cloudOpsParts(moduleId: string) {
  if (!partNumber.test(moduleId)) return [];
  return Object.keys(records[moduleId] || {}).sort().flatMap(part => {
    const row = cloudOpsPart(moduleId, part);
    return row ? [row] : [];
  });
}

export type CloudOpsVideo = NonNullable<ReturnType<typeof cloudOpsPart>>;
