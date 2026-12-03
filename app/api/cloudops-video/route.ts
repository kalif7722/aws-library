import { cloudOpsPart, cloudOpsParts } from "../../courses/aws-cloudops-engineer-associate/cloudops-video-release";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams, moduleId = params.get("module") ?? "";
  if (!/^\d{2}$/.test(moduleId)) return new Response("Not found", { status: 404 });
  if (params.has("part")) {
    const row = cloudOpsPart(moduleId, params.get("part") ?? "");
    if (!row) return new Response("Not found", { status: 404 });
    try {
      const response = await fetch(row.captionOrigin, { redirect: "error", signal: AbortSignal.timeout(9000) });
      if (response.status === 200 && response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "text/vtt"
        && response.headers.get("content-length") === String(row.captionBytes) && row.captionBytes <= 16384) {
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength === row.captionBytes && new TextDecoder().decode(bytes).startsWith("WEBVTT")) {
          return new Response(bytes, { headers: { "Content-Type": "text/vtt; charset=utf-8",
            "Cache-Control": "public,max-age=3600", "X-Content-Type-Options": "nosniff" } });
        }
      }
    } catch { /* Temporary upstream failures must not block video playback. */ }
    return new Response("Captions temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  // The immutable index lists only exact, reviewed uploads. Do not issue up to
  // 27 remote HEAD requests in the viewer: slow metadata can hide usable videos.
  const videos = cloudOpsParts(moduleId).map(({ part, video, caption }) => ({ part, video, caption }));
  return Response.json({ videos }, { headers: { "Cache-Control": "public,max-age=60,s-maxage=300" } });
}
