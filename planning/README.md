# Managing the MVP plan

The [roadmap](roadmap.json) defines dependencies. The [MVP plan](../docs/mvp.md#work) describes deliverables. Keep one detailed plan per development change in plans/. Write plans and review evidence in English. News, quotations and content corrections follow [editorial review](../docs/mvp.md#review).

## Launch boundary

A–I cover the pilot. J1 is optional and depends on I1. The CLI checks landing only. Even if it lists J1, wait for actual public launch and an explicit request before planning or evaluating Geesome. A deferred launch keeps J1 on hold. Evaluation does not authorize migration.

The [static hosting change plan](plans/changes/static-hosting.json) records the documentation decision separately from product plans. It does not complete H1 or H2.

The [reader decision](plans/changes/reader-h.json) records the owner’s choice of H for F2 after F1 landed. F2 still waits for E3. The original F1 report remains linked to its roadmap item.

## Check status

From the repository root with Node.js 22 and full Git history, run

```sh
npm ci
npm test
git fetch origin main
npm run roadmap:status -- --base origin/main
npm run roadmap:next -- --base origin/main
npm run roadmap:parallel -- --base origin/main
npm run requirements:search -- "document"
npm run plan:ready -- planning/plans/data-event-contract.json
```

Commands support `--json`. Use `npm run --silent` for machine-readable output. CI checks the graph against the MVP table. Use roadmap:next against the current origin/main to find available work. A1 is a historical example of a linked plan. A successful plan:ready validates structure. Implementation requires a separate preReview.

## Process one change

1. Select an available item using next. Check actual files and inputs before assigning candidates from parallel. Capture the request in an issue. Check whether the item already has a linked plan before creating one. See [A1](plans/data-event-contract.json) for the format.
2. Start from current main and save BASE. If needed create a plan with `npm run plan:new -- short-slug`, populate it and run plan:ready. Include planning/roadmap.json in the file map if linking a new plan. Give an independent reviewer the original task, clarifications and plan. Search prior requirements. Show the owner the file map including the plan, risks and recommendations. Revise and repeat review after feedback.
3. After approval record preReview with BASE and file map, mark agreed requirements, check plan:ready and commit only the plan JSON (PLAN). Recheck changed requirements. Share the SHA and write boundaries. Keep implementation files untouched until approval.
4. During implementation link a new plan using `plans/short-slug.json` in the roadmap item’s plan field. Run npm test and commit changes (IMPL). A second independent reviewer checks the diff, negative cases, file map and prior rules. Provide observable evidence for every R. Repeat checks and review after fixes. Explain path deviations in postReview.deviations.
5. Commit postReview, PLAN and IMPL references and completed tasks separately. In a clean tree run `npm run plan:done -- planning/plans/data-event-contract.json` for A1 or substitute the active plan path. Publish results in the PR. Refresh verification after code changes. The owner merges.
6. Preserve individual commits when merging plans with Git evidence. Squash and rebase change verified identities. Update main and check status with an explicit base. Only landed unlocks dependencies. Without a base, recent reviews may appear reviewed and historical ones stale. Inspect history and review base before continuing after stale.

Use a new plan for the next PR. Search by paths, symbols and scenario. Explicitly record any decision to change previously agreed behaviour.

## Planning Core integration

App Master commit [156b96f](https://github.com/MicrowaveDev/app-master/commit/156b96fd1816efac1097c8b6640b65e0b3ac1bbf) was verified against 148fc0a with 54 tests, packaging and CLI installation. Independent review led to regression checks for transitive blocking and invalid plan names.

Integration here began at b506e4d in PR #2. package-lock.json pins the archive and checksum. Initial checks covered 27 roadmap rows, table consistency, absence of cycles and A1 as the only available task. Use roadmap:status to check subsequent progress.
