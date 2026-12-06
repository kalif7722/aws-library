import { createVerifiedRollout } from "./cloudops-rollout-wiring";
import verifiedM06 from "./cloudops-m06-verified.json";
import verifiedRolloutManifest from "./cloudops-rollout-verified.json";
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
const m12Part24: CloudOpsVideo[] = [
  {
    "part": "24a",
    "title": "DNS Firewall Alert and Block",
    "lessonIds": [
      "soa03-12-022"
    ],
    "video": "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/CloudOps-M12-P24-DNS-Firewall-Alert-and-Block.mp4",
    "videoBytes": 4934471,
    "captionOrigin": "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/CloudOps-M12-P24-DNS-Firewall-Alert-and-Block.en.vtt",
    "captionBytes": 884,
    "captionHash": "2aebe625150e4dc2607a8362a8f32f67d1f465866873bbcb2072c959ddc40477",
    "caption": "/api/cloudops-video?module=12&part=24a"
  },
  {
    "part": "24b",
    "title": "WAF Managed Rule Count",
    "lessonIds": [
      "soa03-12-023"
    ],
    "video": "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/CloudOps-M12-P24-WAF-Managed-Rule-Count.mp4",
    "videoBytes": 4978201,
    "captionOrigin": "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/CloudOps-M12-P24-WAF-Managed-Rule-Count.en.vtt",
    "captionBytes": 793,
    "captionHash": "6dd7ef537ecdbbe3315591fbb493a29b9e560230806410d9a1d8928d2e35442a",
    "caption": "/api/cloudops-video?module=12&part=24b"
  }
];
const verifiedRollout = new Map(Object.entries({ ...verifiedRolloutManifest, "06": verifiedM06 }).map(([moduleId,cuts]) =>
  [moduleId, createVerifiedRollout(moduleId, cuts, legacyParts(moduleId), curriculum.modules.find(m => m.id === moduleId)?.lessons.map(l => l.id) ?? [])] as const
));
const verifiedIntroVideos: CloudOpsVideo[] = [
  {
    "part": "01",
    "title": "CloudOps Course Introduction",
    "lessonIds": [
      "soa03-00-001",
      "soa03-00-002",
      "soa03-00-003"
    ],
    "video": "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/CloudOps-M00-P01-Course-Introduction-Andrew.mp4",
    "videoBytes": 12876448,
    "captionOrigin": "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/CloudOps-M00-P01-Course-Introduction-Andrew.en.vtt",
    "captionBytes": 4996,
    "captionHash": "0028dd7f1f96dea8452708a77b1b6c00ee330b4f660466c1b827eadb24b1babe",
    "caption": "/api/cloudops-video?module=00&part=01",
    "position": 1
  },
  {
    "part": "02",
    "title": "Set Up and Use a Safe AWS Sandbox",
    "lessonIds": [
      "soa03-00-004",
      "soa03-00-005",
      "soa03-00-006",
      "soa03-00-007"
    ],
    "video": "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/CloudOps-M00-P02-Safe-Sandbox-Andrew.mp4",
    "videoBytes": 10267941,
    "captionOrigin": "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/CloudOps-M00-P02-Safe-Sandbox-Andrew.en.vtt",
    "captionBytes": 4228,
    "captionHash": "402fdccd5bc52d3de4aefca9a396b37b08b85cad5e2200172871eb4248bfd236",
    "caption": "/api/cloudops-video?module=00&part=02",
    "position": 2
  }
];
export function cloudOpsPart(moduleId: string, part: string): CloudOpsVideo | undefined {
  if (moduleId === "00") return verifiedIntroVideos.find(row => row.part === part);
  const checked = verifiedRollout.get(moduleId);
  if (checked && (moduleId !== "12" || checked.alternates("24").length > 0)) return checked.resolve(part);
  if (moduleId === "12") {
    if (part === "24") return m12Part24[0];
    const cut = m12Part24.find(v => v.part === part);
    if (cut) return cut;
  }
  return moduleId === "09" && resolver ? resolver.resolve(part) : legacyPart(moduleId, part);
}
export function cloudOpsParts(moduleId: string): CloudOpsVideo[] {
  if (moduleId === "00") return verifiedIntroVideos;
  const checked = verifiedRollout.get(moduleId);
  if (checked && (moduleId !== "12" || checked.alternates("24").length > 0)) return checked.rows;
  if (moduleId === "12") return legacyParts(moduleId).flatMap(v => v.part === "24" ? m12Part24 : [v]);
  return moduleId === "09" && resolver ? resolver.rows : legacyParts(moduleId);
}
export function cloudOpsPartAlternates(moduleId: string, part: string): CloudOpsVideo[] {
  if (moduleId === "00") return verifiedIntroVideos.filter(row => row.part === part);
  const checked = verifiedRollout.get(moduleId);
  if (checked && (moduleId !== "12" || checked.alternates("24").length > 0)) return checked.alternates(part);
  if (moduleId === "12" && part === "24") return m12Part24;
  return moduleId === "09" && resolver ? resolver.alternates(part) : [];
}

