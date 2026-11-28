import rawPins from "./aip-reviewed-pins.json";

export const AIP_MEDIA_ROOT="https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/aip";
export const AIP_REVIEWED_REVISION="2026-11-28-aip-reviewed-v1";
export type AipScene={slide:number;title:string;start_seconds:number;duration_seconds:number};
type Pin={manifest:string;videoBytes:number;first:string;last:string;captions:string;transcript:string};
type Ready={url:string;duration:number;scenes:AipScene[];captions:string};
const pins:Record<string,Pin>=rawPins;
const sampleBytes=16384;
const cache=new Map<string,{expires:number;result:Promise<Ready|null>}>();
async function hash(b:ArrayBuffer){
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),v=>v.toString(16).padStart(2,"0")).join("");
}
async function small(url:string,digest:string){
  const r=await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(2500)});
  if(!r.ok) return null;
  const bytes=await r.arrayBuffer();
  if(bytes.byteLength>512000||await hash(bytes)!==digest)return null;
  return new TextDecoder().decode(bytes);
}
async function range(url:string,start:number,end:number,total:number,expected:string){
  const r=await fetch(url,{
    headers:{Range:`bytes=${start}-${end}`},cache:"no-store",signal:AbortSignal.timeout(2500)
  });
  if(r.status!==206||r.headers.get("content-range")!==`bytes ${start}-${end}/${total}`){await r.body?.cancel();return false;}
  const bytes=await r.arrayBuffer();
  return bytes.byteLength===sampleBytes && await hash(bytes)===expected;
}
export async function resolveAipReviewedRelease(module:string,part:string|null){
  if(!part||!/^\d{2}$/.test(module)||!/^\d{2}$/.test(part))return null;
  const key=`${module}-${part}`, pin=pins[key];
  if(!pin)return null;
  const existing=cache.get(key);
  if(existing&&existing.expires>Date.now())return existing.result;
  const url=`${AIP_MEDIA_ROOT}/module-${module}/releases/${AIP_REVIEWED_REVISION}/part-${part}/aip-module-${module}-part-${part}`;
  const result=(async()=>{
    try{
      const text=await small(`${url}-manifest.json`,pin.manifest);
      if(!text)return null;
      const manifest=JSON.parse(text);
      if(manifest.module!==module||manifest.part!==part||manifest.release_id!==AIP_REVIEWED_REVISION||
        manifest.video_bytes!==pin.videoBytes||!Number.isFinite(manifest.duration_seconds)||manifest.duration_seconds<=0||
        !Array.isArray(manifest.scenes)||!manifest.scenes.length||manifest.scenes.some((s:AipScene)=>!Number.isInteger(s.slide)||!s.title||!Number.isFinite(s.start_seconds)||!Number.isFinite(s.duration_seconds)||s.duration_seconds<=0))return null;
      const [caps,transcript,first,last]=await Promise.all([
        small(`${url}.vtt`,pin.captions),
        small(`${url}-transcript.txt`,pin.transcript),
        range(`${url}.mp4`,0,sampleBytes-1,pin.videoBytes,pin.first),
        range(`${url}.mp4`,pin.videoBytes-sampleBytes,pin.videoBytes-1,pin.videoBytes,pin.last)
      ]);
      if(!caps?.startsWith("WEBVTT")||!transcript||!first||!last)return null;
      return {url,duration:manifest.duration_seconds,scenes:manifest.scenes as AipScene[],captions:caps};
    }catch{return null;}
  })();
  const record={expires:Date.now()+10000,result};
  cache.set(key,record);
  void result.then(ready=>{if(ready)record.expires=Date.now()+300000;});
  return result;
}
