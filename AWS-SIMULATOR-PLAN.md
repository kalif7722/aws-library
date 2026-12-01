# AWS simulator plan

1. Extend the Visual Cloud Learning simulator in place. Link the guided S3 exercise from the homepage.
2. Establish a coverage matrix by service, workflow, option, region, and course. Record the AWS documentation and verification date for each supported workflow.
3. Build on the current service directory, simulator state, and guided practice definitions. Reuse scenario steps, resource dependencies, completion checks, and reset across courses.
4. Fill option-level gaps in course order. Verify validation, defaults, permissions, state transitions, and cleanup. Add cross-service scenarios when their dependencies are modeled.
5. Verify the published entry point and existing courses after each release.

## Implementation prompt

Extend the AWS simulator in Visual Cloud Learning at aws-library.kalifs.workers.dev. Preserve existing courses and the site's deployment configuration. Start with the guided Amazon S3 exercise. Add a visible launch link, validate general purpose bucket names, persist simulated progress, and require deletion of the uploaded object version before deletion of the empty bucket. Use the current guided practice and resource state, and verify the success path and the out-of-order deletion guard. For future labs, match documented AWS workflows and options in a Visual Cloud Learning interface and report coverage explicitly.

## Scope of this release

The exercise covers one general purpose bucket and one simulated object version. Directory buckets, account-regional names, complete version histories, and other S3 options need separate coverage.
