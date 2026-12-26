// Read-only EL10 review audit. Does not approve, publish, or mutate assets.
import { createHash } from 'node:crypto';
import { writeFileSync, appendFileSync } from 'node:fs';

const { GITHUB_REPOSITORY, GITHUB_SHA, GH_TOKEN, GITHUB_STEP_SUMMARY } = process.env;
const root = 'docs/el10-fidelity-review';
const publicBase = 'https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev';
const encoded = path => path.split('/').map(encodeURIComponent).join('/');
const api = path => 'https://api.github.com/repos/' + GITHUB_REPOSITORY + '/contents/' + encoded(path) + '?ref=' + encodeURIComponent(GITHUB_SHA);
const githubHeaders = { Authorization: 'Bearer ' + GH_TOKEN, Accept: 'application/vnd.github.raw+json' };

async function fetchWithRetry(url, options = {}) {
  let last;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(url, {...options, signal: AbortSignal.timeout(45000)});
      if (r.status !== 429 && r.status < 500) return r;
      last = Error('HTTP ' + r.status);
      await r.body?.cancel();
    } catch (e) { last = e; }
    await new Promise(resolve => setTimeout(resolve, (attempt+1)*700));
  }
  throw last;
}
async function headBytes(response) {
  if (!response.body) throw Error('Empty response body');
  const reader = response.body.getReader();
  let result = Buffer.alloc(0);
  try {
    while (result.length < 32) {
      const {value, done} = await reader.read();
      if (done) break;
      result = Buffer.concat([result, Buffer.from(value)]);
    }
    return result.subarray(0, 32);
  } finally { await reader.cancel(); }
}
function parseWebp(b) {
  if (b.length < 30 || b.toString('ascii',0,4) !== 'RIFF' || b.toString('ascii',8,12) !== 'WEBP') throw Error('Not WebP');
  const format = b.toString('ascii',12,16);
  let width, height;
  if (format === 'VP8L' && b[20] === 0x2f) {
    const x = b.readUInt32LE(21); width = (x & 0x3fff)+1; height = ((x >>> 14)&0x3fff)+1;
  } else if (format === 'VP8X') {
    width = b.readUIntLE(24,3)+1; height = b.readUIntLE(27,3)+1;
  } else if (format === 'VP8 ' && b[23] === 0x9d && b[24] === 1 && b[25] === 0x2a) {
    width = b.readUInt16LE(26)&0x3fff; height = b.readUInt16LE(28)&0x3fff;
  } else throw Error('Unexpected WebP chunk ' + format);
  return {format,width,height};
}
const sha = b => createHash('sha256').update(b).digest('hex');
async function githubBytes(path) {
  const r = await fetchWithRetry(api(path), {headers:githubHeaders});
  if (!r.ok) throw Error(path + ' HTTP ' + r.status);
  return Buffer.from(await r.arrayBuffer());
}
async function pool(items, limit, func) {
  const result = new Array(items.length); let i=0;
  await Promise.all(Array.from({length:Math.min(items.length,limit)}, async()=> {
    for (;;) { const n=i++; if(n>=items.length) return; result[n]=await func(items[n],n); }
  }));
  return result;
}
const ledger = JSON.parse((await githubBytes(root + '/rollout-ledger.json')).toString('utf8'));
const sources = [...new Set(ledger.branchOrder.flatMap(b=>b.paths.map(e=>e.path)))];
const sourceAudit = await pool(sources, 8, async source => {
  try {
    const r=await fetchWithRetry(publicBase + encoded(source),{headers:{Range:'bytes=0-31'}});
    if (!r.ok) { const status=r.status;await r.body?.cancel();return {source,status,available:false}; }
    return {source,status:r.status,available:true,...parseWebp(await headBytes(r))};
  } catch (e) {return {source,available:false,error:String(e)};}
});
// Recheck any failed range probe with an ordinary GET. Read only the header;
// report HTTP status or invalid format rather than assuming a missing source.
for (const [i, first] of sourceAudit.entries()) {
  if (first.available) continue;
  try {
    const r = await fetchWithRetry(publicBase + encoded(first.source));
    if (!r.ok) {
      const status = r.status; await r.body?.cancel();
      sourceAudit[i] = {...first,recheckStatus:status};
    } else {
      const b = await headBytes(r);
      try { sourceAudit[i] = {source:first.source,status:r.status,available:true,rechecked:true,...parseWebp(b)}; }
      catch(e) {
        let type = b[0]===137 && b.toString('ascii',1,4)==='PNG' ? 'PNG' : b[0]===255 && b[1]===216 ? 'JPEG' : null;
        if(type) sourceAudit[i]={source:first.source,status:r.status,available:true,rechecked:true,format:type,warning:'Non-WebP original at mapped .webp path'};
        else sourceAudit[i]={...first,recheckStatus:r.status,recheckError:String(e),first16:b.subarray(0,16).toString('hex')};
      }
    }
  } catch(e) { sourceAudit[i]={...first,recheckError:String(e)}; }
  console.log('SOURCE RECHECK '+JSON.stringify(sourceAudit[i]));
}
const sourceMap = new Map(sourceAudit.map(x=>[x.source,x]));
// Check likely path variations without changing the catalog or treating a
// similar service as a verified source. Human source comparison is required.
const alternatePaths = {
  '/el10/aws-chatbot.webp': ['/el10/q-developer-chat.webp','/el10/ai/aws-chatbot.webp','/el10/developer-tools/aws-chatbot.webp'],
  '/el10/aws-sts.webp': ['/el10/sts.webp','/el10/security/aws-sts.webp','/el10/security/sts.webp','/el10/security-identity-compliance/aws-sts.webp'],
  '/el10/compute/amazon-ec2-auto-scaling.webp': ['/el10/compute/ec2-auto-scaling.webp','/el10/amazon-ec2-auto-scaling.webp','/el10/compute/auto-scaling.webp','/el10/auto-scaling.webp'],
  '/el10/aws-schema-conversion-tool.webp': ['/el10/migration/aws-schema-conversion-tool.webp','/el10/migration/schema-conversion-tool.webp','/el10/database/aws-schema-conversion-tool.webp','/el10/schema-conversion-tool.webp'],
  '/el10/aws-cdk.webp': ['/el10/developer-tools/aws-cdk.webp','/el10/developer-tools/cdk.webp','/el10/cdk.webp'],
  '/el10/aws-tools-sdk.webp': ['/el10/developer-tools/aws-tools-sdk.webp','/el10/developer-tools/aws-tools-and-sdks.webp','/el10/aws-tools-and-sdks.webp','/el10/developer-tools/tools-sdk.webp'],
  '/el10/IoT/iot-events.webp': ['/el10/iot/iot-events.webp','/el10/iot/aws-iot-events.webp','/el10/aws-iot-events.webp']
};
const alternateAudit = await pool(Object.entries(alternatePaths).flatMap(([mapped,paths])=>paths.map(candidate=>({mapped,candidate}))),6,async e=>{
  try {
    const r=await fetchWithRetry(publicBase+encoded(e.candidate),{headers:{Range:'bytes=0-31'}});
    if(!r.ok){const status=r.status;await r.body?.cancel();return {...e,status,available:false};}
    const b=await headBytes(r);let info;
    try {info=parseWebp(b);} catch(error) {
      if(b[0]===137&&b.toString('ascii',1,4)==='PNG')info={format:'PNG',width:b.readUInt32BE(16),height:b.readUInt32BE(20)};
      else if(b[0]===255&&b[1]===216)info={format:'JPEG'};
      else throw error;
    }
    return {...e,status:r.status,available:true,...info};
  } catch(error){return {...e,available:false,error:String(error)};}
});
for(const x of alternateAudit.filter(x=>x.available)) console.log('POSSIBLE ALTERNATE '+JSON.stringify(x));
const unknownAudit=await pool(sourceAudit.filter(x=>!x.available&&x.recheckStatus===200),2,async e=>{
  try {
    const r=await fetchWithRetry(publicBase+encoded(e.source));const b=Buffer.from(await r.arrayBuffer());
    return {source:e.source,status:r.status,contentType:r.headers.get('content-type'),bytes:b.length,sha256:sha(b),prefix:b.subarray(0,16).toString('hex')};
  } catch(error){return {source:e.source,error:String(error)};}
});
for(const x of unknownAudit)console.log('UNKNOWN SOURCE '+JSON.stringify(x));
const entries=ledger.firstBranch.filter(e=>e.publicAsset || e.reviewAsset);
const reviewed = await pool(entries, 3, async e => {
  const {name,source,reviewAsset,publicAsset,sha256} = e;
  const result={name,source,reviewAsset,publicAsset,visualQA:e.status};
  try {
    let b;
    if (publicAsset) {
      if (!publicAsset.startsWith(publicBase+'/el10/8k/')) throw Error('Unexpected public asset host or path');
      const r=await fetchWithRetry(publicAsset);if(!r.ok)throw Error('Public HTTP '+r.status);b=Buffer.from(await r.arrayBuffer());
      if(sha(b)!==sha256)throw Error('Approved SHA256 mismatch');
    } else b=await githubBytes(reviewAsset);
    Object.assign(result,parseWebp(b),{bytes:b.length,sha256:sha(b)});
    if(result.width!==7680 || result.height!==4320 || result.format!=='VP8L') throw Error('Not native 8K lossless VP8L');
    result.binaryPass=true;
  } catch(e) {result.binaryPass=false;result.error=String(e);}
  console.log((result.binaryPass?'PASS ':'FAIL ')+source+' '+(result.sha256||result.error));
  return result;
});
const branchCoverage = ledger.branchOrder.map(b=>({
  branch:b.title, entries:b.paths.length,
  available:b.paths.filter(e=>sourceMap.get(e.path)?.available).length,
  unavailable:b.paths.filter(e=>!sourceMap.get(e.path)?.available).map(e=>e.path)
}));
const result={auditCommit:GITHUB_SHA,uniqueSources:sources.length,sourceAudit,branchCoverage,reviewed,alternateAudit,unknownAudit,warning:'Binary checks only. No visual QA approval, no production mapping or uploads.'};
writeFileSync('el10-binary-audit.json',JSON.stringify(result,null,2)+'\n');
const summary = [
  '# EL10 read-only binary audit',
  '',
  '- Review asset binary checks: '+reviewed.filter(x=>x.binaryPass).length+'/'+reviewed.length+' passed.',
  '- Unique original source availability: '+sourceAudit.filter(x=>x.available).length+'/'+sources.length+'.',
  '- This is **not** a visual-quality approval or release.',
  '', '| Branch | Source entries | Available | Unavailable |', '|---|---:|---:|---|',
  ...branchCoverage.map(b=>'| '+b.branch+' | '+b.entries+' | '+b.available+' | '+(b.unavailable.join('; ') || 'None')+' |'),
  '', 'Full per-image dimensions and SHA256: artifact el10-binary-audit.'
].join('\n');
console.log(summary);
if(GITHUB_STEP_SUMMARY)appendFileSync(GITHUB_STEP_SUMMARY,summary+'\n');
if(reviewed.some(x=>!x.binaryPass))process.exitCode=1;
