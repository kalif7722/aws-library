import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";

const NEW = "2026-12-08-aip-animation-upgrades-v1";
const OLD = "2026-11-28-aip-reviewed-v1";
const LEGACY = "2026-example-legacy";
const ROOT = new URL("../", import.meta.url);
const sha = text => createHash("sha256").update(text).digest("hex");
const bytes = 16384;
const scope = [7, 8, 9, 10].flatMap(module => {
  const starts = { 7: 2, 8: 1, 9: 1, 10: 1 };
  const ends = { 7: 11, 8: 11, 9: 7, 10: 5 };
  const pad = n => String(n).padStart(2, "0");
  return Array.from({ length: ends[module] - starts[module] + 1 },
    (_, i) => `${pad(module)}-${pad(starts[module] + i)}`);
});
const apiFiles = [
  "app/api/_shared/aip-reviewed-release.ts",
  "app/api/_shared/aip-animation-upgrade-release.ts",
  "app/api/aip-video/route.ts",
  "app/api/aip-video-captions/route.ts",
];
const request = (module = "08", part = "01", rev) => ({
  nextUrl: new URL(`https://unit.invalid/?${new URLSearchParams({
    module, ...(part === null ? {} : { part }), ...(rev === undefined ? {} : { rev }),
  })}`),
});

async function routes(t, pins, oldPins) {
  const dir = await mkdtemp(join(tmpdir(), "aip-animation-upgrade-test-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (const file of apiFiles) {
    const target = join(dir, file.replace(/\.ts$/, ".mjs"));
    await mkdir(join(target, ".."), { recursive: true });
    let source = await readFile(new URL(file, ROOT), "utf-8");
    source = source.replace(/from "(\.[^"]+)"/g, (_, name) =>
      `from "${name + ".mjs"}"`);
    await writeFile(target, stripTypeScriptTypes(source));
  }
  for (const [filename, table] of [["aip-reviewed-pins", oldPins], ["aip-animation-upgrade-pins", pins]]) {
    await writeFile(join(dir, `app/api/_shared/${filename}.json.mjs`), `export default ${JSON.stringify(table)};`);
  }
  const imp = file => import(pathToFileURL(join(dir, `app/api/${file}/route.mjs`)));
  return { video: (await imp("aip-video")).GET, cc: (await imp("aip-video-captions")).GET };
}

function fixture(release, key, patchManifest) {
  const [module, part] = key.split("-");
  const first = Buffer.alloc(bytes, release === NEW ? Number(part) : 201);
  const last = Buffer.alloc(bytes, release === NEW ? Number(module) : 202);
  const full = Buffer.concat([first, Buffer.alloc(1024, 0x30), last]);
  const videoSha = sha(full);
  const slot = release === NEW ? 38.9 : 38.0;
  const manifest = JSON.stringify({
    module, part, release_id: release, script_revision: OLD, video_bytes: full.length,
    video_sha256: videoSha, duration_seconds: slot,
    scenes: [{ slide: 1, title: "First verified chapter", start_seconds: 0, duration_seconds: slot }],
    ...patchManifest,
  });
  const captions = `WEBVTT\n\n00:00:00.000 --> 00:00:01.000\n${release} / ${key}\n`;
  const transcript = `Source-preserved transcript for ${release} / ${key}\n`;
  return {
    full, first, last, videoSha, manifest, captions, transcript, slot,
    pin: { manifest: sha(manifest), videoBytes: full.length, videoSha, first: sha(first), last: sha(last),
      captions: sha(captions), transcript: sha(transcript) },
  };
}

function fixtures(changeKey = "08-01", manifestChanges = {}) {
  const current = new Map(scope.map(key => [key, fixture(NEW, key, key === changeKey ? manifestChanges : {})]));
  const earlier = new Map(["08-01", "08-02", "07-02", "06-01"].map(key => [key, fixture(OLD, key)]));
  return {
    current, earlier,
    pins: Object.fromEntries([...current].map(([k, v]) => [k, v.pin])),
    oldPins: Object.fromEntries([...earlier].map(([k, v]) => [k, v.pin])),
  };
}

function mockOrigin(t, f, tweak = (_, response) => response) {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (input, init) => {
    const url = new URL(input);
    assert.match(url.origin, /^https:\/\/pub-[a-f0-9]+\.r2\.dev$/);
    const rev = /\/releases\/([^/]+)\//.exec(url.pathname)?.[1];
    if (rev === NEW) assert.equal(init.redirect, "manual", "Match deployed Workers redirect support and do not follow redirects");
    const key = /aip-module-(\d{2})(?:-part-(\d{2}))?/.exec(url.pathname)?.slice(1).filter(Boolean).join("-");
    const range = new Headers(init.headers).get("range");
    const call = { url, rev, key, range, method: init.method };
    calls.push(call);
    const ends = s => url.pathname.endsWith(s);
    const res = (body, contentType, status = 200, headers = {}) =>
      new Response(body, { status, headers: { "content-type": contentType, ...headers } });
    function origin() {
      if (!rev) {
        if (ends("-manifest.json")) {
          const [module, part] = key.split("-");
          return res(JSON.stringify({ module, part: part ?? null, script_revision: LEGACY, duration_seconds: 29,
            scenes: [{ slide: 1, title: "Legacy chapter", start_seconds: 0, duration_seconds: 29 }] }), "application/json");
        }
        if (ends(".vtt")) return res("WEBVTT\n\nLegacy caption", "text/vtt; charset=utf-8");
        if (ends(".mp4") && init.method === "HEAD") return res(null, "video/mp4");
        return res(null, "text/plain", 404);
      }
      const asset = (rev === NEW ? f.current : f.earlier).get(key);
      if (!asset) return res(null, "text/plain", 404);
      if (ends("-manifest.json")) return res(asset.manifest, "application/json");
      if (ends(".vtt")) return res(asset.captions, "text/vtt; charset=utf-8");
      if (ends("-transcript.txt")) return res(asset.transcript, "text/plain; charset=utf-8");
      const [start, end] = range?.slice(6).split("-").map(Number) ?? [];
      return res(asset.full.subarray(start, end + 1), "video/mp4", 206,
        { "content-range": `bytes ${start}-${end}/${asset.full.length}`, "content-length": String(end - start + 1) });
    }
    return tweak(call, origin()) ?? origin();
  };
  t.after(() => { globalThis.fetch = original; });
  return calls;
}

test("checked-in pin table is inactive or contains exactly the approved scope", async () => {
  const pins = JSON.parse(await readFile(
    new URL("app/api/_shared/aip-animation-upgrade-pins.json", ROOT), "utf-8"));
  assert.ok(pins && !Array.isArray(pins) && typeof pins === "object");
  if (Object.keys(pins).length) assert.deepEqual(Object.keys(pins).sort(), [...scope].sort());
});

test("empty array, partial table, unapproved key, malformed SHA, and empty table never activate any new part", async t => {
  for (const mode of ["empty", "array", "partial", "unapproved", "malformed"]) {
    await t.test(mode, async t => {
      const f = fixtures();
      if (mode === "empty") f.pins = {};
      if (mode === "array") f.pins = [];
      if (mode === "partial") delete f.pins["09-02"];
      if (mode === "unapproved") {
        delete f.pins["09-02"];
        f.pins["09-08"] = fixture(NEW, "09-08").pin;
      }
      if (mode === "malformed") f.pins["09-02"].videoSha = "no";
      const { video, cc } = await routes(t, f.pins, f.oldPins);
      const calls = mockOrigin(t, f);
      assert.equal((await (await video(request())).json()).revision, OLD);
      assert.equal((await video(request("08", "01", NEW))).status, 404);
      assert.equal((await cc(request("08", "01", NEW))).status, 404);
      assert.equal(calls.filter(x => x.rev === NEW).length, 0);
    });
  }
});

test("valid new default, exact old and new addresses, chapter and caption identity, range math, cache isolation", async t => {
  const f = fixtures();
  const { video, cc } = await routes(t, f.pins, f.oldPins);
  const calls = mockOrigin(t, f);
  const result = await video(request());
  const body = await result.json();
  assert.equal(result.headers.get("cache-control"), "no-store, max-age=0");
  assert.equal(body.revision, NEW);
  assert.equal(body.durationSeconds, 38.9);
  assert.deepEqual(body.chapters, [{ slide: 1, title: "First verified chapter", startSeconds: 0, durationSeconds: 38.9 }]);
  assert.match(body.videoUrl, new RegExp(`/releases/${NEW}/.*\\.mp4\\?v=${NEW}$`));
  assert.match(body.transcriptUrl, new RegExp(`/releases/${NEW}/.*-transcript\\.txt\\?v=${NEW}$`));
  assert.match(body.captionsUrl, new RegExp(`rev=${NEW}$`));
  assert.equal(calls.length, 5);
  const total = f.current.get("08-01").full.length;
  assert.deepEqual(calls.filter(x => x.range).map(x => x.range), [
    "bytes=0-16383", `bytes=${total - bytes}-${total - 1}`,
  ]);
  const cap = await cc({ nextUrl: new URL(body.captionsUrl, "https://unit.invalid") });
  assert.equal(cap.headers.get("content-type"), "text/vtt; charset=utf-8");
  assert.equal(await cap.text(), f.current.get("08-01").captions);
  assert.equal((await (await video(request("08", "01", NEW))).json()).revision, NEW);
  assert.equal(calls.length, 5);
  assert.equal((await (await video(request("08", "01", OLD))).json()).revision, OLD);
  assert.equal(await (await cc(request("08", "01", OLD))).text(), f.earlier.get("08-01").captions);
  assert.equal(calls.length, 10);
  assert.equal((await (await video(request("08", "02"))).json()).revision, NEW);
  assert.equal(calls.length, 15);
  assert.equal(await (await cc(request("08", "02", NEW))).text(), f.current.get("08-02").captions);
  assert.equal(calls.length, 15);
});

test("wrong new identity, hashes, MIME, or ranges fail closed and retain old default", async t => {
  const rejects = {
    "wrong manifest release": { manifest: { release_id: OLD } },
    "remote manifest redirect not followed": { patch: ["-manifest.json", new Response(null, {status: 302, headers: {location: "https://unopened.invalid/"}})] },
    "wrong manifest SHA": { patch: ["-manifest.json", new Response("{}", { headers: { "content-type": "application/json" } })] },
    "wrong whole-video SHA in manifest": { manifest: { video_sha256: "f".repeat(64) } },
    "unordered manifest chapters": { manifest: { scenes: [
      { slide: 1, title: "Later", start_seconds: 4, duration_seconds: 3 },
      { slide: 2, title: "Earlier", start_seconds: 1, duration_seconds: 2 },
    ] } },
    "caption wrong MIME": { patch: [".vtt", new Response("WEBVTT", { headers: { "content-type": "text/plain" } })] },
    "caption hash mismatch": { patch: [".vtt", new Response("WEBVTT\n\nDifferent", { headers: { "content-type": "text/vtt" } })] },
    "truncated transcript": { patch: ["-transcript.txt", new Response(null, { status: 404 })] },
    "full response instead of 206": { patch: [".mp4", new Response("not partial", { headers: { "content-type": "video/mp4" } })] },
    "206 wrong MIME": { range: h => h.set("content-type", "application/octet-stream") },
    "206 compressed encoding": { range: h => h.set("content-encoding", "gzip") },
    "206 range total mismatch": { range: h => h.set("content-range", "bytes 0-16383/88888") },
    "206 range body too short": { range: h => h.set("content-length", "16383"), data: Buffer.alloc(16383, 1) },
    "206 range hash mismatch": { range: () => {}, data: Buffer.alloc(bytes, 0xff), lastOnly: true },
    "206 range body too large without length": { range: h => h.delete("content-length"), data: Buffer.alloc(bytes + 1, 1) },
  };
  for (const [mode, rule] of Object.entries(rejects)) {
    await t.test(mode, async t => {
      const f = fixtures("08-01", rule.manifest);
      const { video, cc } = await routes(t, f.pins, f.oldPins);
      mockOrigin(t, f, (call, response) => {
        if (call.rev !== NEW || call.key !== "08-01") return response;
        if (rule.patch && call.url.pathname.endsWith(rule.patch[0])) return rule.patch[1];
        if (rule.range && call.range && (!rule.lastOnly || !call.range.startsWith("bytes=0-"))) {
          const h = new Headers(response.headers);
          rule.range(h);
          return new Response(rule.data ?? response.body, { status: 206, headers: h });
        }
        return response;
      });
      const explicit = await video(request("08", "01", NEW));
      assert.equal(explicit.status, 404);
      assert.deepEqual(await explicit.json(), { status: "processing" });
      assert.equal((await cc(request("08", "01", NEW))).status, 404);
      assert.equal((await (await video(request())).json()).revision, OLD);
      assert.equal((await (await video(request("08", "02"))).json()).revision, NEW);
    });
  }
});

test("input scope, unknown and legacy revisions, and older playable default when both pinned revisions are unavailable", async t => {
  const f = fixtures();
  const { video, cc } = await routes(t, f.pins, f.oldPins);
  const calls = mockOrigin(t, f, (call, response) => call.rev && call.key === "08-01"
    ? new Response(null, { status: 404 }) : response);
  assert.equal((await video(request("../08", "01"))).status, 400);
  assert.equal((await cc(request("08", "x1"))).status, 400);
  assert.equal((await cc(request("08", "", NEW))).status, 400);
  assert.equal((await video(request("08", null, NEW))).status, 404);
  assert.equal((await video(request("08", "12", NEW))).status, 404);
  assert.equal((await cc(request("06", "01", NEW))).status, 404);
  assert.equal(calls.length, 0);
  assert.equal((await video(request("08", "01", "not-a-revision"))).status, 404);
  assert.equal(calls.filter(x => x.rev).length, 0);
  assert.equal((await (await video(request("08", "01", LEGACY))).json()).revision, LEGACY);
  assert.equal((await (await video(request())).json()).revision, LEGACY);
  assert.equal((await video(request("08", "01", OLD))).status, 404);
  assert.equal((await cc(request("08", "01", OLD))).status, 404);
  assert.equal((await (await video(request("06", "01"))).json()).revision, OLD);
  assert.equal((await (await video(request("00", null))).json()).revision, LEGACY);
  assert.equal(await (await cc(request("00", null, LEGACY))).text(), "WEBVTT\n\nLegacy caption");
});

test("temporary origin failure is retried after the part-revision cache TTL", async t => {
  const f = fixtures();
  const { video, cc } = await routes(t, f.pins, f.oldPins);
  const realNow = Date.now;
  let now = realNow();
  Date.now = () => now;
  t.after(() => { Date.now = realNow; });
  let deployed = false;
  const calls = mockOrigin(t, f, (call, response) =>
    !deployed && call.rev === NEW && call.key === "08-01" ? new Response(null, { status: 404 }) : response);
  assert.equal((await (await video(request())).json()).revision, OLD);
  deployed = true;
  assert.equal((await cc(request("08", "01", NEW))).status, 404);
  assert.equal(calls.filter(x => x.rev === NEW).length, 1);
  now += 10001;
  assert.equal((await (await video(request())).json()).revision, NEW);
  assert.equal(calls.filter(x => x.rev === NEW).length, 6);
});
