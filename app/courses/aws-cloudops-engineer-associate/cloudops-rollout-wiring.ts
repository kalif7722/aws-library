import type { CloudOpsVideo } from "./cloudops-video-release";

type Cut = {
  part: string; sourceParts: string[]; title: string; lessonIds: string[];
  videoName: string; videoBytes: number; videoHash: string;
  captionName: string; captionBytes: number; captionHash: string;
};
const mediaOrigin = "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/";
const name = /^[A-Za-z0-9][A-Za-z0-9_-]*\.(?:mp4|vtt)$/;
const vtt = /^(?:[A-Za-z0-9][A-Za-z0-9_-]*)\.en\.vtt$/;
const hash = /^[0-9a-f]{64}$/;
const token = /^(?:r\d{2}|24a|24b)$/;
const parts = new Set(["06","07","08","10","11","12","13"]);

export function createVerifiedRollout(moduleId: string, cuts: Cut[] | undefined, old: CloudOpsVideo[], legalIds: string[]) {
  if (!parts.has(moduleId) || !cuts?.length || !old.length) return;
  const oldByPart = new Map(old.map(x => [x.part, x]));
  const restored = moduleId === "07" ? Array.from({length:14}, (_,i) => String(i+1).padStart(2,"0")) : [];
  const prior = new Set([...restored, ...oldByPart.keys()]);
  const approvedIds = new Set(legalIds);
  const byPart = new Map<string, CloudOpsVideo>();
  const byLegacy = new Map<string, CloudOpsVideo[]>();
  for (const cut of cuts) {
    const isRestored = restored.includes(cut.part) && cut.sourceParts.length === 1 && cut.sourceParts[0] === cut.part;
    // Independently verified original P22 caption under its retained transport basename.
    const verifiedAlternateCaption = moduleId === "10" && cut.part === "r35"
      && cut.videoName === "CloudOps-M10-P22-Fresh-Motion.mp4"
      && cut.captionName === "CloudOps-M10-P22-Visual-Walkthrough.en.vtt"
      && cut.videoHash === "8d82e02c0656ea79975cf335771f8a1af3549f709779ddd314d092bb5ff373da"
      && cut.captionHash === "2bd63918011c2e252be7946d9d9055c6d3e715438ca1fd3f4da884cf2511b867";
    if ((!token.test(cut.part) && !isRestored) || byPart.has(cut.part) || !cut.title || !cut.sourceParts.length ||
      cut.sourceParts.some(x => !prior.has(x)) || !cut.lessonIds.every(x => approvedIds.has(x)) ||
      !name.test(cut.videoName) || !cut.videoName.endsWith(".mp4") || !vtt.test(cut.captionName) ||
      (!verifiedAlternateCaption && cut.videoName.slice(0, -4) !== cut.captionName.slice(0, -7)) ||
      !Number.isSafeInteger(cut.videoBytes) || cut.videoBytes < 1 ||
      !Number.isSafeInteger(cut.captionBytes) || cut.captionBytes < 1 || cut.captionBytes > 16384 ||
      !hash.test(cut.videoHash) || !hash.test(cut.captionHash)) return;
    const release: CloudOpsVideo = {
      part: cut.part, title: cut.title, lessonIds: cut.lessonIds, video: mediaOrigin + cut.videoName,
      videoBytes: cut.videoBytes, captionOrigin: mediaOrigin + cut.captionName, captionBytes: cut.captionBytes,
      captionHash: cut.captionHash, caption: `/api/cloudops-video?module=${moduleId}&part=${cut.part}`,
    };
    byPart.set(cut.part, release);
    for (const alias of cut.sourceParts) byLegacy.set(alias, [...(byLegacy.get(alias) ?? []), release]);
  }
  const emitted = new Set<string>();
  const rows: CloudOpsVideo[] = [];
  const preserve = (alias: string) => moduleId === "06" && /^(?:01|02|03|04|05|06)$/.test(alias);
  if (moduleId === "06" && [...byLegacy.keys()].some(preserve)) return;
  if (Array.from(prior).some(alias => !byLegacy.has(alias) && !preserve(alias))) return;
  for (const alias of Array.from(prior).sort()) {
    const upgrades = byLegacy.get(alias);
    if (!upgrades && preserve(alias)) {
      const retained = oldByPart.get(alias);
      if (retained) rows.push(retained);
    }
    if (upgrades) {
      for (const replacement of upgrades) {
        if (!emitted.has(replacement.part)) {
          rows.push(replacement); emitted.add(replacement.part);
        }
      }
    }
  }
  // Position is display-only: numeric legacy tokens still resolve to their own content.
  const positioned = rows.map((row, i) => ({...row, position: i + 1}));
  const display = new Map(positioned.map(row => [row.part,row]));
  const alternates = (p: string) => (byLegacy.get(p) ?? []).map(row => display.get(row.part)!);
  return {rows: positioned, resolve: (p: string) => alternates(p)[0] ?? display.get(p), alternates};
}
