import Link from "next/link";
import type { CloudOpsVideo } from "./cloudops-video-release";

export const cloudOpsCourseHref = "/courses/aws-cloudops-engineer-associate";
export function cloudOpsVideoHref(moduleId:string, part?:string) {
  return `${cloudOpsCourseHref}/visual/module-${moduleId}${part ? `?video=${part}` : ""}#video-lectures`;
}

export function CloudOpsVideoIndex({modules}:{modules:{id:string;title:string;count:number}[]}) {
  const total = modules.reduce((sum,m)=>sum+m.count,0);
  if (!total) return null;
  return <section id="video-lectures" className="cloudops-visual cloudops-video-index" aria-labelledby="cloudops-video-index-title">
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">CLOUDOPS · WATCH THE COURSE</p>
      <h2 id="cloudops-video-index-title">Video lessons</h2>
      <p>{total} video lessons across {modules.length} modules. Choose a module to watch its videos.</p>
    </header>
    <nav className="cloudops-video-modules" aria-label="CloudOps video modules">
      {modules.map(m=><Link key={m.id} href={cloudOpsVideoHref(m.id)} prefetch={false} data-cloudops-video-module={m.id}>
        <small>MODULE {m.id}</small><strong>{m.title}</strong><span>{m.count} video lessons <span aria-hidden="true">→</span></span>
      </Link>)}
    </nav>
  </section>;
}

export function CloudOpsVideoLibrary({moduleId,videos,requestedPart,alternateParts=[]}:{moduleId:string;videos:CloudOpsVideo[];requestedPart?:string;alternateParts?:CloudOpsVideo[]}) {
  if (!videos.length) return null;
  const active=videos.find(item=>item.part===requestedPart)??videos[0];
  const n=videos.indexOf(active);
  const label=(v:CloudOpsVideo)=>v.position ? `LESSON ${v.position}` : `PART ${v.part}`;
  return <section id="video-lectures" className="cloudops-video-library" aria-labelledby="cloudops-videos-title">
    <header className="cloudops-header">
      <p className="cloudops-eyebrow">MODULE {moduleId} · WATCH</p>
      <h2 id="cloudops-videos-title">Video lessons</h2>
      <p>{videos.length} video lessons in this module. <a href="#visual-lessons">Prefer slides? Open the visual lessons.</a></p>
    </header>
    <div className="cloudops-video-layout">
      <div className="cloudops-watch">
        <p className="cloudops-eyebrow">{label(active)}</p>
        <h3>{active.title}</h3>
        <video key={active.part} controls playsInline preload="none" src={active.video} data-active-part={active.part}
          aria-label={`Module ${moduleId}, ${active.position ? label(active) : "Part " + active.part}: ${active.title}`}>
          <track kind="captions" label="English" srcLang="en" src={active.caption}/>
        </video>
        {alternateParts.length > 1 && <nav aria-label="Updated lessons for this bookmark">
          <p>This topic now spans {alternateParts.length} lessons:</p>
          <ol>{alternateParts.map(v=><li key={v.part}>
            <Link href={cloudOpsVideoHref(moduleId,v.part)} prefetch={false}>{v.title}</Link>
          </li>)}</ol>
        </nav>}
        <nav aria-label="Adjacent video lessons" className="cloudops-video-prevnext">
          {n>0&&<Link href={cloudOpsVideoHref(moduleId,videos[n-1].part)} prefetch={false}>← Previous video</Link>}
          {n<videos.length-1&&<Link href={cloudOpsVideoHref(moduleId,videos[n+1].part)} prefetch={false}>Next video →</Link>}
        </nav>
      </div>
      <nav aria-label={`Module ${moduleId} video lessons`} className="cloudops-video-list">
        <ol aria-label="Video parts">{videos.map(v=><li key={v.part}>
          <Link href={cloudOpsVideoHref(moduleId,v.part)} prefetch={false} data-video-part={v.part}
            aria-current={v.part===active.part?"true":undefined}>
            <span aria-hidden="true">▶</span><div><small>{label(v)}</small><strong>{v.title}</strong></div>
          </Link>
        </li>)}</ol>
      </nav>
    </div>
  </section>;
}
