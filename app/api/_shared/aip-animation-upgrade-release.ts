import rawPins from "./aip-animation-upgrade-pins.json";
import { AIP_MEDIA_ROOT, type AipScene } from "./aip-reviewed-release";

export const AIP_ANIMATION_UPGRADE_REVISION = "2026-12-08-aip-animation-upgrades-v1";

type Pin = {
  manifest: string;
  videoBytes: number;
  videoSha: string;
  first: string;
  last: string;
  captions: string;
  transcript: string;
};
type Ready = { url: string; duration: number; scenes: AipScene[]; captions: string };

const approvedParts = new Set([
  "07-02", "07-03", "07-04", "07-05", "07-06", "07-07", "07-08", "07-09", "07-10", "07-11",
  "08-01", "08-02", "08-03", "08-04", "08-05", "08-06", "08-07", "08-08", "08-09", "08-10", "08-11",
  "09-01", "09-02", "09-03", "09-04", "09-05", "09-06", "09-07",
  "10-01", "10-02", "10-03", "10-04", "10-05",
]);
const sampleBytes = 16384;
const maxTextBytes = 512000;
const sha256 = /^[a-f0-9]{64}$/;
const cache = new Map<string, { expires: number; result: Promise<Ready | null> }>();

function isPin(value: unknown): value is Pin {
  if (!value || typeof value !== "object") return false;
  const pin = value as Partial<Pin>;
  const bytes = pin.videoBytes;
  return typeof bytes === "number" && Number.isSafeInteger(bytes) && bytes >= sampleBytes * 2 &&
    [pin.manifest, pin.videoSha, pin.first, pin.last, pin.captions, pin.transcript]
      .every(digest => typeof digest === "string" && sha256.test(digest));
}

function loadActivatedPins(value: unknown): Map<string, Pin> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return new Map();
  const entries = Object.entries(value);
  // Write the whole reviewed table only after all four objects for all parts are verified.
  if (entries.length !== approvedParts.size) return new Map();
  const activated = new Map<string, Pin>();
  for (const [part, pin] of entries) {
    if (!approvedParts.has(part) || !isPin(pin)) return new Map();
    activated.set(part, pin);
  }
  return activated;
}

const pins = loadActivatedPins(rawPins);

function mime(response: Response) {
  return response.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
}

async function boundedBytes(response: Response, maxBytes: number) {
  const stream = response.body;
  if (!stream) return null;
  // Fetch returns decoded bytes. A compressed response's length describes the transport,
  // so bound the decoded stream independently and only compare identity lengths.
  const encoding = response.headers.get("content-encoding")?.trim().toLowerCase();
  const length = !encoding || encoding === "identity" ? response.headers.get("content-length") : null;
  if (length !== null &&
      (!/^\d+$/.test(length) || !Number.isSafeInteger(Number(length)) || Number(length) > maxBytes)) {
    await stream.cancel();
    return null;
  }
  const reader = stream.getReader();
  const buffer = new Uint8Array(maxBytes);
  let size = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (size + chunk.value.byteLength > maxBytes) {
        await reader.cancel();
        return null;
      }
      buffer.set(chunk.value, size);
      size += chunk.value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  if (length !== null && size !== Number(length)) return null;
  return buffer.buffer.slice(0, size);
}

async function hash(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    byte => byte.toString(16).padStart(2, "0")).join("");
}

async function text(url: string, expectedSha: string, expectedMime: string) {
  const response = await fetch(url, {
    cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(2500),
  });
  if (response.status !== 200 || mime(response) !== expectedMime) {
    await response.body?.cancel();
    return null;
  }
  const bytes = await boundedBytes(response, maxTextBytes);
  return bytes && await hash(bytes) === expectedSha
    ? new TextDecoder("utf-8", { fatal: true }).decode(bytes) : null;
}

async function range(url: string, start: number, end: number, total: number, expectedSha: string) {
  const response = await fetch(url, {
    headers: { Range: `bytes=${start}-${end}`, "Accept-Encoding": "identity" }, cache: "no-store",
    redirect: "manual", signal: AbortSignal.timeout(2500),
  });
  const encoding = response.headers.get("content-encoding")?.trim().toLowerCase();
  if (response.status !== 206 || mime(response) !== "video/mp4" ||
      (encoding && encoding !== "identity") ||
      response.headers.get("content-range") !== `bytes ${start}-${end}/${total}`) {
    await response.body?.cancel();
    return false;
  }
  const bytes = await boundedBytes(response, sampleBytes);
  return bytes?.byteLength === sampleBytes && await hash(bytes) === expectedSha;
}

function sceneIsValid(value: unknown, duration: number): value is AipScene {
  if (!value || typeof value !== "object") return false;
  const scene = value as Partial<AipScene>;
  return Number.isInteger(scene.slide) && typeof scene.title === "string" && Boolean(scene.title.trim()) &&
    typeof scene.start_seconds === "number" && Number.isFinite(scene.start_seconds) &&
    scene.start_seconds >= 0 && scene.start_seconds < duration &&
    typeof scene.duration_seconds === "number" && Number.isFinite(scene.duration_seconds) &&
    scene.duration_seconds > 0;
}

export async function resolveAipAnimationUpgrade(module: string, part: string | null) {
  if (!/^\d{2}$/.test(module) || !part || !/^\d{2}$/.test(part)) return null;
  const key = `${module}-${part}`;
  const pin = pins.get(key);
  if (!pin) return null;
  const revision = AIP_ANIMATION_UPGRADE_REVISION;
  const cacheKey = `${key}:${revision}`;
  const existing = cache.get(cacheKey);
  if (existing && existing.expires > Date.now()) return existing.result;
  const url = `${AIP_MEDIA_ROOT}/releases/${revision}/aip-module-${module}-part-${part}`;
  const version = `?v=${encodeURIComponent(revision)}`;
  const result = (async (): Promise<Ready | null> => {
    try {
      const content = await text(`${url}-manifest.json`, pin.manifest, "application/json");
      if (!content) return null;
      const manifest = JSON.parse(content);
      const duration = manifest?.duration_seconds;
      if (manifest?.module !== module || manifest?.part !== part || manifest?.release_id !== revision ||
          manifest.video_bytes !== pin.videoBytes || manifest.video_sha256 !== pin.videoSha ||
          typeof duration !== "number" || !Number.isFinite(duration) || duration <= 0 ||
          !Array.isArray(manifest.scenes) || !manifest.scenes.length ||
          !manifest.scenes.every((scene: unknown, i: number, scenes: AipScene[]) =>
            sceneIsValid(scene, duration) && (i === 0 || scene.start_seconds >= scenes[i - 1].start_seconds))) return null;
      const [captions, transcript, first, last] = await Promise.all([
        text(`${url}.vtt`, pin.captions, "text/vtt"),
        text(`${url}-transcript.txt${version}`, pin.transcript, "text/plain"),
        range(`${url}.mp4${version}`, 0, sampleBytes - 1, pin.videoBytes, pin.first),
        range(`${url}.mp4${version}`, pin.videoBytes - sampleBytes, pin.videoBytes - 1, pin.videoBytes, pin.last),
      ]);
      if (!captions || !/^WEBVTT(?:[ \t].*)?\r?\n/.test(captions) || !transcript?.trim() || !first || !last)
        return null;
      return { url, duration, scenes: manifest.scenes as AipScene[], captions };
    } catch {
      return null;
    }
  })();
  const record = { expires: Date.now() + 10000, result };
  cache.set(cacheKey, record);
  void result.then(ready => { if (ready) record.expires = Date.now() + 300000; });
  return result;
}
