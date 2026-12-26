# EL10 source and binary audit — all AWS service branches

Read-only GitHub Actions run: https://github.com/kalif7722/aws-library/actions/runs/51991108919

- 37/37 staged/committed review assets pass 7680 × 4320 VP8L lossless binary checks. The ten user-approved R2 assets were also matched to approved SHA256. No visual QA approval is inferred from these checks.
- 322 distinct catalog source paths across 14 branches; 315 reachable image assets at exact mapped paths, including two PNG files served with .webp names (Organizations and Kinesis Data Streams). The other seven exact paths require recovery or explicit source alias verification.
- Management & Governance: 50 original images available for 51 catalog entries (the obsolete Chatbot duplicate has no source at that old path). Current inventory: 10 approved R2-staged, 27 committed review candidates, 13 awaiting detailed review/commit (CUR corrected locally but interrupted upload). No production mapping change.
- AWS Cloud Financial Management: all nine source paths reachable. Shared services must be reused only after source fidelity QA.

| Mapped original | Finding | Next action |
|---|---|---|
| /el10/aws-chatbot.webp | HTTP 404, canonical Q Developer in chat applications already confirmed as same catalog service | Use canonical source only once it passes visual QA and release verification |
| /el10/compute/amazon-ec2-auto-scaling.webp | HTTP 404; general AWS Auto Scaling source /el10/auto-scaling.webp exists | Compare scope and original references; do not alias unless the exact intended service visual is confirmed |
| /el10/IoT/iot-events.webp | HTTP 404; lowercase /el10/iot/iot-events.webp returns 2048×1152 VP8L | Verify source visual, then use correct path or a versioned mapping |
| /el10/aws-sts.webp | HTTP 200 but invalid image bytes, content type incorrectly indicates WebP | Recover original from authorized backup |
| /el10/aws-schema-conversion-tool.webp | HTTP 200 but invalid image bytes | Recover original from authorized backup |
| /el10/aws-cdk.webp | HTTP 200 but invalid image bytes | Recover original from authorized backup |
| /el10/aws-tools-sdk.webp | HTTP 200 but invalid image bytes | Recover original from authorized backup |

The four invalid objects are distinct hashes and roughly 600 KB each, with the same non-image header. Encoding that header as base64 yields a fragment matching a truncated-output warning. This indicates probable prior corruption of the uploaded bytes; it does not establish who or what caused it. No valid alternate path found in the tested candidates. A targeted saved-file search found CDK lesson diagrams but not the exact original EL10 posters; do not substitute them. Full binary audit JSON is attached to the workflow run.

## Resume
The previous workspace became unavailable during CUR upload. On reconnect, verify the existing local lossless file and upload only after matching its Git blob hash. Resume AWS Management Console, AppConfig, Proton, Snow Family, Application Recovery Controller, Copilot, App2Container, Support, Resilience Hub, Service Control Policies, CloudWatch Synthetics and CloudTrail Lake. Do not blindly rerun completed images. Complete full-region and 1:1 QA, stage checked versioned R2 assets, verify exact public SHA256, update exclusive viewer mappings and verify live only once the entire first branch passes the release gate.

## Historical source recovery follow-up

- R2 read-only EL10 prefix scan: [run 51991974523](https://github.com/kalif7722/aws-library/actions/runs/51991974523), 433 keys, no separate backup matching the four invalid assets. IoT Events lowercase key confirmed; the auto-scaling and Q Developer chat candidates already noted above remain available.
- Git pre-deletion source verification: [run 51992295644](https://github.com/kalif7722/aws-library/actions/runs/51992295644). Original commit 02ac22f785f246aa11e24f8514d477781753de9d holds the same four corrupt objects, matching their R2 SHA256 exactly.
- Full file-history inspection: [run 51992523931](https://github.com/kalif7722/aws-library/actions/runs/51992523931). The earliest asset publication commit 123b092582be8a27a07362e975ef0c537cc1084b (2026-09-08) also contains truncated originals. No complete embedded RIFF stream was present in the known revisions.

| Original | Declared original WebP bytes | Earliest Git revision bytes | R2 embedded bytes available |
|---|---:|---:|---:|
| AWS CDK | 1,995,026 | 786,445 | 600,014 |
| AWS Schema Conversion Tool | 2,149,084 | 786,444 | 600,013 |
| AWS STS | 2,218,184 | 786,445 | 600,014 |
| AWS Tools and SDKs | 2,104,602 | 786,446 | 600,014 |

These originals cannot be restored identically from the incomplete bytes. Need complete authorized source files when reaching their branches. No synthetic replacements or changes to production mappings. The four gaps do not prevent the Management & Governance branch from being completed once workspace access returns.

## OCR diagnostic and workspace interruption

Read-only OCR diagnostic [run 51991746914](https://github.com/kalif7722/aws-library/actions/runs/51991746914) compares original and restored text across all 27 committed review candidates. Reports and selected crop pairs are diagnostic only; a discrepancy may be an OCR disagreement rather than a genuine content change. Whole-poster/native zoom evaluation remains mandatory. The image-processing workspace is still disconnected; CUR corrected locally but not committed; resume first branch as recorded above. No change to the live website.
