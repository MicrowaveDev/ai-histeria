# Contributing to the archive

Read the [data format](data/README.md), [language policy](README.md#language-policy) and [editorial rules](docs/mvp.md#review). Keep development changes and source submissions in separate PRs. Submit public links and short original excerpts with English context. Leave scores, panel membership and review decisions to editors.

## Local checks

Use Node.js 22 from the repository root.

```sh
npm ci
npm test
npm run --silent hysteria -- validate
npm run --silent hysteria -- validate --changed
```

Installation may use the network. The checks run offline. Both validation modes scan all current records, including unchanged records that reference deleted files. They cannot identify removal of an unreferenced record without a baseline. Review the Git diff for removals, identity changes and edits to historical revisions.

Use `npm run --silent hysteria -- show EVENT_ID` to inspect one event by its original ID, replacing EVENT_ID with an existing key. This prints linked material even when editorial review is pending. The initial production archive has no events. Tests build temporary archives from [synthetic examples](tests/fixtures/synthetic/). Keep those examples out of data/archive.

## Resolving diagnostics

Fix the first reported file and field, then rerun the check. Keep original IDs when moving an event. Restore lost citations or correct the affected reference with editorial review. Submit an English translation with each non-English passage and review its hash after corrections. A stale assessment stays in history pending review. A possible duplicate needs a human comparison. A clean validation result does not verify a quotation, grant publication approval or make a record eligible for the clock.
