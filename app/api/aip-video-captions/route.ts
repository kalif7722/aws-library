import type { NextRequest } from "next/server";

import { AIP_MEDIA_ROOT as ROOT, AIP_REVIEWED_REVISION, resolveAipReviewedRelease } from "../_shared/aip-reviewed-release";
import { AIP_ANIMATION_UPGRADE_REVISION, resolveAipAnimationUpgrade } from "../_shared/aip-animation-upgrade-release";
const CAPTIONS: Record<string, string> = {
  "00": "module-00/aip-module-00.vtt",
  "01-01": "module-01/part-01/aip-module-01-part-01.vtt",
  "01-02": "module-01/part-02/aip-module-01-part-02.vtt",
  "01-03": "module-01/part-03/aip-module-01-part-03.vtt",
  "01-04": "module-01/part-04/aip-module-01-part-04.vtt",
  "01-05": "module-01/part-05/aip-module-01-part-05.vtt",
  "01-06": "module-01/part-06/aip-module-01-part-06.vtt",
  "03-01": "module-03/part-01/aip-module-03-part-01.vtt",
  "03-02": "module-03/part-02/aip-module-03-part-02.vtt",
  "03-03": "module-03/part-03/aip-module-03-part-03.vtt",
  "03-04": "module-03/part-04/aip-module-03-part-04.vtt",
  "03-05": "module-03/part-05/aip-module-03-part-05.vtt",
  "03-06": "module-03/part-06/aip-module-03-part-06.vtt",
  "03-07": "module-03/part-07/aip-module-03-part-07.vtt",
  "03-08": "module-03/part-08/aip-module-03-part-08.vtt",
  "04-01": "module-04/part-01/aip-module-04-part-01.vtt",
  "04-02": "module-04/part-02/aip-module-04-part-02.vtt",
  "04-03": "module-04/part-03/aip-module-04-part-03.vtt",
  "04-04": "module-04/part-04/aip-module-04-part-04.vtt",
  "05-01": "module-05/part-01/aip-module-05-part-01.vtt",
  "05-02": "module-05/part-02/aip-module-05-part-02.vtt",
  "05-03": "module-05/part-03/aip-module-05-part-03.vtt",
  "05-04": "module-05/part-04/aip-module-05-part-04.vtt",
  "05-05": "module-05/part-05/aip-module-05-part-05.vtt",
  "05-06": "module-05/part-06/aip-module-05-part-06.vtt",
  "05-07": "module-05/part-07/aip-module-05-part-07.vtt",
  "06-01": "module-06/part-01/aip-module-06-part-01.vtt",
  "06-02": "module-06/part-02/aip-module-06-part-02.vtt",
  "06-03": "module-06/part-03/aip-module-06-part-03.vtt",
  "06-04": "module-06/part-04/aip-module-06-part-04.vtt",
  "06-05": "module-06/part-05/aip-module-06-part-05.vtt",
  "06-06": "module-06/part-06/aip-module-06-part-06.vtt",
  "06-07": "module-06/part-07/aip-module-06-part-07.vtt",
  "06-08": "module-06/part-08/aip-module-06-part-08.vtt",
  "06-09": "module-06/part-09/aip-module-06-part-09.vtt",
  "06-10": "module-06/part-10/aip-module-06-part-10.vtt",
  "06-11": "module-06/part-11/aip-module-06-part-11.vtt",
  "06-12": "module-06/part-12/aip-module-06-part-12.vtt",
  "06-13": "module-06/part-13/aip-module-06-part-13.vtt",
  "07-01": "module-07/part-01/aip-module-07-part-01.vtt",
  "07-02": "module-07/part-02/aip-module-07-part-02.vtt",
  "08-01": "module-08/part-01/aip-module-08-part-01.vtt",
  "08-02": "module-08/part-02/aip-module-08-part-02.vtt",
  "08-03": "module-08/part-03/aip-module-08-part-03.vtt",
  "08-04": "module-08/part-04/aip-module-08-part-04.vtt",
  "08-05": "module-08/part-05/aip-module-08-part-05.vtt",
  "08-06": "module-08/part-06/aip-module-08-part-06.vtt",
  "08-07": "module-08/part-07/aip-module-08-part-07.vtt",
  "08-08": "module-08/part-08/aip-module-08-part-08.vtt",
  "08-09": "module-08/part-09/aip-module-08-part-09.vtt",
  "08-10": "module-08/part-10/aip-module-08-part-10.vtt",
  "08-11": "module-08/part-11/aip-module-08-part-11.vtt",
  "09-01": "module-09/part-01/aip-module-09-part-01.vtt",
  "09-02": "module-09/part-02/aip-module-09-part-02.vtt",
  "09-03": "module-09/part-03/aip-module-09-part-03.vtt",
  "09-04": "module-09/part-04/aip-module-09-part-04.vtt",
  "09-05": "module-09/part-05/aip-module-09-part-05.vtt",
  "09-06": "module-09/part-06/aip-module-09-part-06.vtt",
  "09-07": "module-09/part-07/aip-module-09-part-07.vtt",
  "10-01": "module-10/part-01/aip-module-10-part-01.vtt",
  "10-02": "module-10/part-02/aip-module-10-part-02.vtt",
  "10-03": "module-10/part-03/aip-module-10-part-03.vtt",
  "10-04": "module-10/part-04/aip-module-10-part-04.vtt",
  "10-05": "module-10/part-05/aip-module-10-part-05.vtt",
  "11-01": "module-11/part-01/aip-module-11-part-01.vtt",
  "11-02": "module-11/part-02/aip-module-11-part-02.vtt",
  "11-03": "module-11/part-03/aip-module-11-part-03.vtt",
  "11-04": "module-11/part-04/aip-module-11-part-04.vtt",
  "12-01": "module-12/part-01/aip-module-12-part-01.vtt",
  "12-02": "module-12/part-02/aip-module-12-part-02.vtt",
  "12-03": "module-12/part-03/aip-module-12-part-03.vtt",
  "12-04": "module-12/part-04/aip-module-12-part-04.vtt",
  "12-06": "module-12/part-06/aip-module-12-part-06.vtt",
  "12-07": "module-12/part-07/aip-module-12-part-07.vtt",
  "13-01": "module-13/part-01/aip-module-13-part-01.vtt",
  "13-02": "module-13/part-02/aip-module-13-part-02.vtt",
  "13-03": "module-13/part-03/aip-module-13-part-03.vtt",
  "13-04": "module-13/part-04/aip-module-13-part-04.vtt",
  "13-05": "module-13/part-05/aip-module-13-part-05.vtt",
  "14-01": "module-14/part-01/aip-module-14-part-01.vtt",
  "14-02": "module-14/part-02/aip-module-14-part-02.vtt",
  "14-03": "module-14/part-03/aip-module-14-part-03.vtt",
  "14-04": "module-14/part-04/aip-module-14-part-04.vtt",
  "15-01": "module-15/part-01/aip-module-15-part-01.vtt",
  "15-02": "module-15/part-02/aip-module-15-part-02.vtt",
  "19-12": "module-19/part-12/aip-module-19-part-12.vtt",
  "19-11": "module-19/part-11/aip-module-19-part-11.vtt",
  "19-10": "module-19/part-10/aip-module-19-part-10.vtt",
  "19-09": "module-19/part-09/aip-module-19-part-09.vtt",
  "19-08": "module-19/part-08/aip-module-19-part-08.vtt",
  "19-07": "module-19/part-07/aip-module-19-part-07.vtt",
  "19-06": "module-19/part-06/aip-module-19-part-06.vtt",
  "19-05": "module-19/part-05/aip-module-19-part-05.vtt",  "19-04": "module-19/part-04/aip-module-19-part-04.vtt",  "19-03": "module-19/part-03/aip-module-19-part-03.vtt",
  "19-02": "module-19/part-02/aip-module-19-part-02.vtt",
  "19-01": "module-19/part-01/aip-module-19-part-01.vtt",
  "17-01": "module-17/part-01/aip-module-17-part-01.vtt",
  "17-02": "module-17/part-02/aip-module-17-part-02.vtt",
  "17-03": "module-17/part-03/aip-module-17-part-03.vtt",
  "17-04": "module-17/part-04/aip-module-17-part-04.vtt",
  "17-05": "module-17/part-05/aip-module-17-part-05.vtt",
  "16-01": "module-16/part-01/aip-module-16-part-01.vtt",
  "16-02": "module-16/part-02/aip-module-16-part-02.vtt",
  "16-03": "module-16/part-03/aip-module-16-part-03.vtt",
  "16-04": "module-16/part-04/aip-module-16-part-04.vtt",
  "16-05": "module-16/part-05/aip-module-16-part-05.vtt",
  "14-05": "module-14/part-05/aip-module-14-part-05.vtt",
  "02-01": "module-02/part-01/aip-module-02-part-01.vtt",
  "02-02": "module-02/part-02/aip-module-02-part-02.vtt",
  "02-03": "module-02/part-03/aip-module-02-part-03.vtt",
  "02-04": "module-02/part-04/aip-module-02-part-04.vtt",
  "02-05": "module-02/part-05/aip-module-02-part-05.vtt",
  "02-06": "module-02/part-06/aip-module-02-part-06.vtt",
  "02-07": "module-02/part-07/aip-module-02-part-07.vtt",
  "02-08": "module-02/part-08/aip-module-02-part-08.vtt",
  "02-09": "module-02/part-09/aip-module-02-part-09.vtt",
  "02-10": "module-02/part-10/aip-module-02-part-10.vtt",
  "02-11": "module-02/part-11/aip-module-02-part-11.vtt",
  "02-12": "module-02/part-12/aip-module-02-part-12.vtt",
  "02-13": "module-02/part-13/aip-module-02-part-13.vtt",
  "02-14": "module-02/part-14/aip-module-02-part-14.vtt",
  "02-15": "module-02/part-15/aip-module-02-part-15.vtt",
  "02-16": "module-02/part-16/aip-module-02-part-16.vtt",
  "02-17": "module-02/part-17/aip-module-02-part-17.vtt",
  "02-18": "module-02/part-18/aip-module-02-part-18.vtt",
  "02-19": "module-02/part-19/aip-module-02-part-19.vtt",
};

export async function GET(request: NextRequest) {
  const module = request.nextUrl.searchParams.get("module") ?? "";
  const part = request.nextUrl.searchParams.get("part");
  const key = part ? `${module}-${part}` : module;
  if (!/^[0-9]{2}$/.test(module) || (part !== null && !/^[0-9]{2}$/.test(part)))
    return new Response("Invalid video ID", { status: 400 });
  const requestedRevision=request.nextUrl.searchParams.get("rev");
  if(requestedRevision===AIP_REVIEWED_REVISION||requestedRevision===AIP_ANIMATION_UPGRADE_REVISION){
    const reviewed=requestedRevision===AIP_ANIMATION_UPGRADE_REVISION
      ?await resolveAipAnimationUpgrade(module,part):await resolveAipReviewedRelease(module,part);
    return reviewed?new Response(reviewed.captions,{headers:{
      "Content-Type":"text/vtt; charset=utf-8","Cache-Control":"no-store, max-age=0"
    }}):new Response("Reviewed captions not ready",{status:404,headers:{"Cache-Control":"no-store, max-age=0"}});
  }
  const captionPath = CAPTIONS[key] ?? (part
    ? `module-${module}/part-${part}/aip-module-${module}-part-${part}.vtt`
    : `module-${module}/aip-module-${module}.vtt`);
  try {
    const revision = request.nextUrl.searchParams.get("rev");
    const versionSuffix = revision ? `?v=${encodeURIComponent(revision)}` : "";
    const result = await fetch(`${ROOT}/${captionPath}${versionSuffix}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6500),
    });
    if (!result.ok) return new Response("Captions not ready", { status: 404 });
    const body = await result.text();
    if (!body.startsWith("WEBVTT")) return new Response("Invalid captions", { status: 502 });
    return new Response(body, {
      headers: {
        "Content-Type": "text/vtt; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return new Response("Captions unavailable", { status: 503 });
  }
}
