# EL10 fidelity restoration — remaining first-branch services

Review candidates only. No production or R2 mapping changes. AWS Config remains the approved benchmark.

All nine revised files have been verified as 7680 × 4320 lossless WebP (VP8L). The comparison JPEGs are scaled down for quick visual inspection; download the WebP for the full-resolution zoom check. Original on the left, revised on the right.

| Service | Side-by-side | 8K WebP |
|---|---|---|
| Systems Manager | [Compare](comparisons/systems-manager.jpg) | [Full resolution](systems-manager-8k-lossless.webp) |
| CloudFormation | [Compare](comparisons/cloudformation.jpg) | [Full resolution](cloudformation-8k-lossless.webp) |
| CloudFormation StackSets | [Compare](comparisons/cloudformation-stacksets.jpg) | [Full resolution](cloudformation-stacksets-8k-lossless.webp) |
| CloudTrail | [Compare](comparisons/cloudtrail.jpg) | [Full resolution](cloudtrail-8k-lossless.webp) |
| Organizations | [Compare](comparisons/organizations.jpg) | [Full resolution](organizations-8k-lossless.webp) |
| Control Tower | [Compare](comparisons/control-tower.jpg) | [Full resolution](control-tower-8k-lossless.webp) |
| Service Catalog | [Compare](comparisons/service-catalog.jpg) | [Full resolution](service-catalog-8k-lossless.webp) |
| Audit Manager | [Compare](comparisons/audit-manager.jpg) | [Full resolution](audit-manager-8k-lossless.webp) |
| EventBridge | [Compare](comparisons/eventbridge-final.jpg) | [Full resolution](eventbridge-final-8k-lossless.webp) |

### Review notes
- Source geometry and palette retained as closely as possible. Text reconstructed as vector glyphs before flattening, including manually transcribed code examples; small icon contours derived from source imagery rather than replaced with unrelated icons.
- Complex charts, large graphic tiles, and source details unsuitable for automatic tracing were preserved and enlarged rather than reinterpreted; their original raster softness may remain. Some icons have minor contour differences.
- This is a review batch, not pixel-identical artwork or fully proofread transcription. Some small labels may still have imperfect text recognition, and manually transcribed code examples may need source verification. Check at 1:1 before promotion. No claim that these are approved for replacing the live originals.
- Earlier rejected candidates are not deployed. The approved [AWS Config benchmark](README.md) remains separately available.
