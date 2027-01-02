# Tools · Archive processing

The reader uses native Node.js 22 ESM. From the repository root run `npm ci`, then `npm run --silent hysteria -- show EVENT_ID --json`. The equivalent direct command is `node tools/src/cli/hysteria.js show EVENT_ID`. Both print JSON. The displayed statements inherit event tags without duplicates. Hashes use the original records. The CLI reads data/ under the current working directory. Errors go to stderr with exit status 1. Run `npm test` to exercise the synthetic example. Production data starts empty.

Run `npm run --silent hysteria -- validate` or `npm run --silent hysteria -- validate --changed`. Both read all current files and validate their references offline. Use `--json` with either command. The first error reports a path, field when available and code. Exit status 0 can include warnings for stale assessments or possible duplicate quotations. See [contribution checks](../CONTRIBUTING.md).

Commands other than show and validate are planned. One library will serve the CLI, editor and site build. It reads the [Data contract](../data/README.md) and produces the [public snapshot](../website/README.md).

## MVP interface

| Example hysteria command | Result |
| --- | --- |
| validate [--changed] | Errors by path, field and code. Check dependent records and global uniqueness even for a diff |
| show EVENT_ID | Event with linked documents, statements and revisions |
| index [--rebuild] | Updated or rebuilt local SQLite index |
| search QUERY --person ID --from DATE --to DATE | FTS5 search with date and speaker filters and stable ID tie-breaking |
| analyze EVENT_ID | Draft assessment bound to its inputs. Model calls require separate configuration |
| clock --date DATE | Snapshot for complete UTC days with coverage and reasons for changes |
| export --format website --date DATE | Versioned website files |

Read commands support `--json`. Run offline fixture checks without a model. Submit archive changes through PRs. Local indexing and inspection leave data files intact.

Apply the [language policy](../README.md#language-policy) during validation, review and export. Check language metadata, translation presence, ID and source hash. Editors verify meaning. Keep incomplete or stale pairs out of public snapshots, search and clock inputs. Index both texts under one statement ID and emit diagnostics and analysis in English.

## Rebuilding

1. Index IDs, paths, dependencies, dates, speakers, tags and text. SQLite with FTS5 in `.cache/` is disposable. Git contains the inputs for recovery without model calls.
2. Compare fingerprints with the last successful build. Traverse reverse dependencies in both old and new graphs for changes and deletions. Rebuild fully on cache loss, schema change or unknown base.
3. Hash deterministic JSON covering the statement, relevant event fields, documents and context used, including any translation used in analysis. Include model, prompt and methodology versions in the reuse key. Adding a sibling quote preserves other reviews unless their context changes.
4. For a statement dated D, recompute windows ending D through D+6 and daily deltas through D+7. Cover both ranges for date moves and all affected periods for panel or methodology changes. Rebuild dependent pages and search.
5. Compare against a full build with identical versions, date and inputs. Replace the active index only after transaction checks pass. Report search errors separately from empty results.

Later options include a semantic search adapter such as Micro Memora and Knowledge Pack export. Evaluate on labelled pairs. Similarity suggests candidates for editorial review. Confirm duplicates independently.

## Publication and interfaces

H1 verifies the export and the complete Astro `dist/` inventory independently of hosting. In H2, `tools/src/deploy/` will transfer that artifact by rsync over SSH into a new release directory, verify it, switch the nginx root atomically and log the outcome. Follow the [release procedure](../docs/publication.md#release) for retries and verified rollback.

Planned operations include `deploy --dry-run`, `deploy`, `deploy status`, `deploy verify` and `deploy rollback`. Dry runs perform no external writes. Only the trusted release stage receives secrets. A future MCP adapter could reuse search and analytics independently of the static site.

## F1 handoff to E3

The [schema](../data/schemas/export/snapshot.schema.json) and [fixture](../tests/fixtures/f1/snapshot.json) model a small successful reading as a map of virtual paths relative to data/v1/. Register common.schema.json as in the [contract test](../tests/snapshot.test.js). Each payload is compact UTF-8 JSON in emitted key order without trailing newline. The manifest lists lowercase SHA-256 for every other file. The date is the last complete UTC day. History runs oldest first. Positive deltaSeconds means closer to midnight. The assessment compares revisions of one statement, separately from daily movement. For F1, each event projects one primary text with one-based paragraph positions. The demonstration contains only the highlighted contribution. Totals cover the panel.

E3 must exclude synthetic inputs before export, verify current assessments and translation hashes upstream and test the public output independently. Full coverage states, all contributions, additional editions, people, search and predictions remain future extensions. Never publish this fixture or assume it proves provenance.
