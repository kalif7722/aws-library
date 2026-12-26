// OCR diagnostic only — no automatic edits, approvals or deployment.
import {writeFileSync, readFileSync, mkdirSync, rmSync, appendFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const {GITHUB_REPOSITORY,GITHUB_SHA,GH_TOKEN,GITHUB_STEP_SUMMARY}=process.env;
const root='docs/el10-fidelity-review';
const publicBase='https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev';
const encodePath=s=>s.split('/').map(encodeURIComponent).join('/');
const api=path=>'https://api.github.com/repos/'+GITHUB_REPOSITORY+'/contents/'+encodePath(path)+'?ref='+GITHUB_SHA;
const headers={Authorization:'Bearer '+GH_TOKEN,Accept:'application/vnd.github.raw+json'};
async function fetchBytes(url,head={}){let last;for(let i=0;i<3;i++){try{const r=await fetch(url,{headers:head,signal:AbortSignal.timeout(45000)});if(r.ok)return Buffer.from(await r.arrayBuffer());last=Error('HTTP '+r.status);await r.body?.cancel();if(r.status===404)throw last;}catch(e){last=e;}await new Promise(r=>setTimeout(r,(i+1)*500));}throw last;}
const ledger=JSON.parse((await fetchBytes(api(root+'/rollout-ledger.json'),headers)).toString('utf8'));
const candidates=ledger.firstBranch.filter(e=>e.reviewAsset);
const W=4096,H=2304; // equal OCR analysis dimensions for source and review
const tool=process.env.MAGICK || 'convert';
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}$%./_-]+/gu,' ').trim();
const words=s=>normalize(s).split(/\s+/).filter(Boolean);
function parseTSV(tsv){
  const rows=tsv.split('\n').slice(1).map(s=>s.split('\t')).filter(a=>a.length>=12&&a[0]==='5'&&a[11].trim());
  const lines=new Map();
  for(const a of rows){
    let k=a.slice(1,5).join(':');let v=lines.get(k)||[];v.push({x:+a[6],y:+a[7],w:+a[8],h:+a[9],confidence:+a[10],text:a.slice(11).join('\t')});lines.set(k,v);
  }
  return [...lines.values()].map(a=>{let x=Math.min(...a.map(t=>t.x)),y=Math.min(...a.map(t=>t.y)),r=Math.max(...a.map(t=>t.x+t.w)),b=Math.max(...a.map(t=>t.y+t.h));return {x,y,w:r-x,h:b-y,text:a.map(t=>t.text).join(' '),confidence:a.reduce((s,t)=>s+t.confidence,0)/a.length,words:a};});
}
function overlap(a,b){
  const x=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x));
  const y=Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
  return x*y/Math.max(1,Math.min(a.w*a.h,b.w*b.h));
}
function dice(a,b){
  let aa=words(a),bb=words(b),m=0,counts=new Map();for(let x of aa)counts.set(x,(counts.get(x)||0)+1);
  for(let x of bb)if(counts.get(x)>0){m++;counts.set(x,counts.get(x)-1);}
  return 2*m/Math.max(1,aa.length+bb.length);
}
const numberTokens=s=>s.match(/(?:[$€£]\s*)?\d[\d,.]*(?:%|\s*(?:GiB|MiB|GB|MB|TB|ms|k|K))?/g)||[];
const cleanNum=s=>s.replace(/\s/g,'').replace(/,/g,'').toLowerCase();
function evaluate(original,review){
  const flags=[];
  for(const line of original){
    if(line.confidence<72 || normalize(line.text).length<4)continue;
    const near=review.filter(b=>overlap(line,b)>.30 || (Math.abs(line.y+line.h/2-b.y-b.h/2)<Math.max(12,line.h*.6)&&Math.max(line.x,b.x)<Math.min(line.x+line.w,b.x+b.w)));
    const best=near.map(b=>({b,similarity:dice(line.text,b.text),overlap:overlap(line,b)})).sort((a,b)=>b.similarity-a.similarity||b.overlap-a.overlap)[0];
    const text=near.sort((a,b)=>a.x-b.x).map(x=>x.text).join(' ');
    let similarity=Math.max(best?.similarity||0,dice(line.text,text)),origNums=numberTokens(line.text).map(cleanNum),reviewNums=numberTokens(text).map(cleanNum);
    const missingNumerals=origNums.filter(n=>!reviewNums.includes(n));
    if(similarity<.55 || missingNumerals.length){
      flags.push({source:line.text,review:text||'(no overlapping OCR result)',confidence:Math.round(line.confidence),similarity:Math.round(similarity*100)/100,missingNumerals,x:line.x,y:line.y,w:line.w,h:line.h,reason:missingNumerals.length?'numeric difference or OCR disagreement':'text difference or OCR disagreement'});
    }
  }
  return flags.sort((a,b)=>(b.missingNumerals.length>0)-(a.missingNumerals.length>0)||a.similarity-b.similarity||b.confidence-a.confidence);
}
mkdirSync('el10-ocr-diagnostic',{recursive:true});
let results=[];
for(const entry of candidates){
  const slug=entry.source.split('/').pop().replace(/\.webp$/,'');
  const dir='el10-ocr-diagnostic/'+slug;mkdirSync(dir,{recursive:true});
  const tmp='/tmp/el10-ocr-'+slug;mkdirSync(tmp,{recursive:true});
  try {
    writeFileSync(tmp+'/original.image',await fetchBytes(publicBase+encodePath(entry.source)));
    writeFileSync(tmp+'/review.image',await fetchBytes(api(entry.reviewAsset),headers));
    for(const name of ['original','review']){
      execFileSync(tool,[tmp+'/'+name+'.image','-resize',W+'x'+H+'!','-colorspace','sRGB',tmp+'/'+name+'.png'],{timeout:90000});
      const tsv=execFileSync('tesseract',[tmp+'/'+name+'.png','stdout','-l','eng','--psm','11','tsv'],{timeout:150000,maxBuffer:20*1024*1024,encoding:'utf8',stdio:['ignore','pipe','ignore']});
      writeFileSync(dir+'/'+name+'.tsv',tsv);
    }
    const orig=parseTSV(readFileSync(dir+'/original.tsv','utf8')),review=parseTSV(readFileSync(dir+'/review.tsv','utf8'));
    const flags=evaluate(orig,review);
    // Save up to six crop pairs. These are selected diagnostic regions, not full QA.
    // Use native review 8K for comparison; source is resized to the same display scale.
    execFileSync(tool,[tmp+'/original.image','-resize','7680x4320!',tmp+'/original8k.png'],{timeout:90000});
    for(const [i,f] of flags.slice(0,6).entries()){
      const scale=7680/W, y=Math.max(0,Math.floor((f.y-18)*scale)),x=Math.max(0,Math.floor((f.x-18)*scale));
      const w=Math.min(7680-x,Math.max(200,Math.ceil((f.w+36)*scale))),h=Math.min(4320-y,Math.max(100,Math.ceil((f.h+36)*scale)));
      const geo=w+'x'+h+'+'+x+'+'+y;
      execFileSync(tool,['(',tmp+'/original8k.png','-crop',geo,'+repage','-resize','1400x400> ',')','(',tmp+'/review.image','-crop',geo,'+repage','-resize','1400x400> ',')','-append','-quality','91',dir+'/flag-'+(i+1)+'.jpg'].map(s=>s.trim()),{timeout:90000});
    }
    const result={slug,source:entry.source,reviewAsset:entry.reviewAsset,originalLines:orig.length,reviewLines:review.length,flags,checkedCommit:GITHUB_SHA,approval:false};
    writeFileSync(dir+'/diagnostic.json',JSON.stringify(result,null,2));
    results.push(result);
    console.log('OCR '+slug+' source='+orig.length+' review='+review.length+' flags='+flags.length+' numeric='+flags.filter(x=>x.missingNumerals.length).length);
    for(const f of flags.slice(0,3))console.log('OCR FLAG '+JSON.stringify({slug,source:f.source,review:f.review,reason:f.reason,missingNumerals:f.missingNumerals}));
  } catch(error){results.push({slug,source:entry.source,error:String(error),approval:false});console.log('OCR ERROR '+slug+' '+String(error));}
  finally{rmSync(tmp,{recursive:true,force:true});}
}
writeFileSync('el10-ocr-diagnostic/summary.json',JSON.stringify(results,null,2));
const summary=['# EL10 OCR diagnostic (not visual approval)','', 'Compared '+results.filter(x=>!x.error).length+'/'+candidates.length+' review candidates at equal OCR analysis dimensions; flags require original comparison.','', '| Service | Source lines | Review lines | Potential flags | Numeric flags |','|---|---:|---:|---:|---:|',...results.map(r=>'| '+r.slug+' | '+(r.originalLines??'error')+' | '+(r.reviewLines??'error')+' | '+(r.flags?.length??'error')+' | '+(r.flags?.filter(x=>x.missingNumerals.length).length??'error')+' |'),'','This workflow produces diagnostic TSVs and selected crop pairs only. No mappings or R2 objects are changed.'].join('\n');
console.log(summary);if(GITHUB_STEP_SUMMARY)appendFileSync(GITHUB_STEP_SUMMARY,summary+'\n');
