// This module is a local, inactive release candidate. Do not enable without independent R2 receipts.
import type { CloudOpsVideo } from "./cloudops-video-release";
const base = "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev/aws-course-videos/previews/cloudops/2026-12-05-verified-v1/";
const exactM09Stem = /^CloudOps-M09-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;
const approvedStems = [
  "CloudOps-M09-P01A",
  "CloudOps-M09-P01B",
  "CloudOps-M09-Choose-the-Right-SSM-Document",
  "CloudOps-M09-Patch-an-AMI-and-Roll-Out",
  "CloudOps-M09-P03-Choose-a-Parameter-Tier-and-Policy",
  "CloudOps-M09-Register-EC2-and-Hybrid-Nodes",
  "CloudOps-M09-Inventory-Observes-State-Manager-Applies",
  "CloudOps-M09-Distribute-a-Package-Once-or-on-a-Schedule",
  "CloudOps-M09-Triage-and-Verify-a-DynamoDB-Throttling-Incident",
  "CloudOps-M09-Choose-the-Right-Systems-Manager-Tool",
  "CloudOps-M09-Verify-a-Tag-Query-Before-a-Fleet-Action",
  "CloudOps-M09-Review-Unattached-EBS-Volumes-Safely",
  "CloudOps-M09-Choose-Session-Manager-and-Verify-Evidence",
  "CloudOps-M09-Find-Which-Runbook-Permission-Failed",
  "CloudOps-M09-Pass-and-Verify-the-Same-Snapshot-ID",
  "CloudOps-M09-Prove-Application-Recovery-After-a-Restart",
  "CloudOps-M09-Read-Automation-Concurrency-and-Error-Limits",
  "CloudOps-M09-Scope-Maintenance-and-Choose-Eligible-Patches",
  "CloudOps-M09-Verify-a-Patch-Canary-Before-Rollout",
  "CloudOps-M09-Diagnose-a-Failed-Execution-Step",
  "CloudOps-M09-Verify-a-Runbook-Version-Before-Promoting",
  "CloudOps-M09-Stop-a-Fleet-Restart-at-Its-Error-Limit",
  "CloudOps-M09-EventBridge-Rule-Matches-and-Schema-Contracts",
  "CloudOps-M09-Authorize-a-Cross-Account-Event-Bus",
  "CloudOps-M09-Follow-a-Paid-Event-Through-a-Pipe",
  "CloudOps-M09-Trace-Failed-EventBridge-Delivery",
  "CloudOps-M09-Choose-DLQ-Reprocessing-or-Archive-Replay",
  "CloudOps-M09-Scope-S3-Notifications-and-Handle-Duplicates",
  "CloudOps-M09-Order-S3-Events-Within-One-Object-Key",
  "CloudOps-M09-Protect-Order-Writes-Across-Async-Retries",
  "CloudOps-M09-Prove-Event-Delivery-Changed-the-Outcome",
  "CloudOps-M09-Validate-AWS-DevOps-Agent-Incident-Evidence",
  "CloudOps-M09-Choose-a-Schedule-or-Alarm-Trigger",
  "CloudOps-M09-Retry-an-Automation-Start-Safely",
  "CloudOps-M09-Guard-a-Runbook-Change-and-Verify-Its-Outcome",
  "CloudOps-M09-Scope-Remediation-and-Prove-Recovery",
];
const legacyPart = /^(?:0[1-9]|1[0-9]|2[0-2])$/;
const sha = /^[0-9a-f]{64}$/;
const record = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === "object" && !Array.isArray(x);
const bytes = (x: unknown): x is number => typeof x === "number" && Number.isSafeInteger(x) && x > 0;
export function createM09Resolver(candidate: unknown, original: readonly CloudOpsVideo[], lessonIds: readonly string[]) {
  if (!record(candidate) || candidate.enabled !== true || candidate.version !== 1 || !Array.isArray(candidate.cuts) || candidate.cuts.length !== 36) return undefined;
  if (original.length !== 22 || original.some((x,i)=>x.part !== String(i+1).padStart(2,"0"))) return undefined;
  const lessonSet = new Set(lessonIds), stems=new Set<string>(), rows: CloudOpsVideo[] = [], equivalent=new Map<string, CloudOpsVideo[]>();
  let previous=0;
  for (const raw of candidate.cuts) {
    if(!record(raw)) return undefined;
    const r=raw;
    const expectedId="r"+String(rows.length+1).padStart(2,"0");
    if (r.part !== expectedId || typeof r.originalPart !== "string" || !legacyPart.test(r.originalPart) || +r.originalPart < previous
      || typeof r.title !== "string" || !r.title.trim() || typeof r.objectStem !== "string" || r.objectStem.length > 120 || !exactM09Stem.test(r.objectStem) || r.objectStem !== approvedStems[rows.length]
      || stems.has(r.objectStem) || !Array.isArray(r.lessonIds) || !r.lessonIds.length || new Set(r.lessonIds).size !== r.lessonIds.length || !r.lessonIds.every(id=>typeof id==="string" && lessonSet.has(id))
      || !bytes(r.videoBytes) || !bytes(r.captionBytes) || r.captionBytes>16384 || typeof r.videoHash!=="string" || !sha.test(r.videoHash)
      || typeof r.captionHash!=="string" || !sha.test(r.captionHash) || !bytes(r.durationMs)
      || r.videoR2Sha256 !== r.videoHash || r.captionR2Sha256 !== r.captionHash || r.playbackVerified!==true) return undefined;
    previous=+r.originalPart;
    stems.add(r.objectStem);
    const stem=base+r.objectStem;
    const part=r.part;
    const video={part,title:r.title, lessonIds:r.lessonIds.slice(),video:stem+".mp4",videoBytes:r.videoBytes,
      captionOrigin:stem+".en.vtt",captionBytes:r.captionBytes,captionHash:r.captionHash,
      caption:`/api/cloudops-video?module=09&part=${part}`,position:rows.length+1};
    rows.push(video);
    equivalent.set(r.originalPart,[...(equivalent.get(r.originalPart)??[]),video]);
  }
  if(equivalent.size!==22) return undefined;
  const byId=new Map(rows.map(r=>[r.part,r]));
  return {rows,resolve:(part:string)=>byId.get(part)??equivalent.get(part)?.[0],
    alternates:(part:string)=>equivalent.get(part)??[]};
}
