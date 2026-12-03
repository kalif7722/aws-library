import { cloudOpsPart, cloudOpsParts } from "../../courses/aws-cloudops-engineer-associate/cloudops-video-release";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams, moduleId = params.get("module") ?? "";
  if (!/^\d{2}$/.test(moduleId)) return new Response("Not found", { status: 404 });
  if (params.has("part")) {
    const row = cloudOpsPart(moduleId, params.get("part") ?? "");
    if (!row) return new Response("Not found", { status: 404 });
    try {
      const response = await fetch(row.captionOrigin, { cache: "no-store", signal: AbortSignal.timeout(9000) });
      if (response.ok && row.captionBytes <= 16384
        && (!response.headers.get("content-length") || Number(response.headers.get("content-length")) <= 16384)) {
        const reader = response.body?.getReader();
        if (!reader) throw new Error("Missing caption body");
        const body = new Uint8Array(row.captionBytes);
        let pos = 0;
        for (;;) {
          const chunk = await reader.read();
          if (chunk.done) break;
          if (pos + chunk.value.byteLength > body.length) {
            await reader.cancel();
            throw new Error("Unexpected caption size");
          }
          body.set(chunk.value, pos);
          pos += chunk.value.byteLength;
        }
        if (pos === body.length && new TextDecoder().decode(body).startsWith("WEBVTT")) {
          const digest = await crypto.subtle.digest("SHA-256", body);
          const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
          if (hash === row.captionHash) return new Response(body, { headers: {
            "Content-Type": "text/vtt; charset=utf-8", "Cache-Control": "public,max-age=3600",
            "X-Content-Type-Options": "nosniff",
          } });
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
