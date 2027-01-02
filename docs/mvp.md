# MVP implementation plan

[Scope](#scope) · [Data contracts](#data) · [Work packages](#work) · [Editorial review](#review) · [Launch criteria](#release) · [Decision log](#log)

<a id="scope"></a>
## 1. Scope

**Owner goal.** An open repository accepts news and statements via PRs. An agent verifies material and explains its decision. Eligible data changes may merge automatically. The site updates after acceptance and shows the connection to the clock.

**First demo.** Submit one quotation from a fork, inspect the report, correct an error, get a fresh report, accept manually and open the record on staging. Repeat with automated decisions in a test repository. Request a primary source for news without direct speech. Explain why an off-panel record leaves the clock unchanged.

**Pilot proposal.** Use TypeScript and Node.js for the CLI, JSON Schema, SQLite with FTS5, static Astro pages, GitHub Actions for checks and builds and a dedicated GitHub App for privileged operations. Start with English text sources. Use English for the interface and all editorial work. Accept other languages only as original source material paired with English translations under the [language policy](../README.md#language-policy). Model provider selection remains open. [Publication](publication.md) will use an ordinary nginx server. The Astro build stays independent of hosting.

**Outside launch scope.** Bulk social collection, video transcription, accounts, gamification, social posting, automated prediction verdicts and historical indexing from 2022. Initial collection can follow a reproducible source list manually.

<a id="data"></a>
## 2. Data contracts

1. [Data v1](../data/README.md) defines JSON in Git, global registries and `data/archive/YYYY/MM-month/YYYY-MM-DD-slug/`. Events group event.json, documents/ and statements/ alongside assessments, predictions, outcomes and translations. Original wording and editorial judgments evolve independently.
2. [Tools](../tools/README.md) reads the archive, validates links and prepares PRs. Git can reproduce the local SQLite index and public export. The CLI, editor and build share one library.
3. [Website](../website/README.md) consumes only the data/v1 snapshot. Stable public IDs resolve independently of path dates.

**First integration test.** Extend the synthetic Data example with another statement and speaker. Accept one assessment and leave the other pending. Verify both in the editorial log and only the first in the export. Add a transcript as corroboration, refresh the assessment and confirm the statement count stays constant. Compare full and incremental builds. Restrict synthetic snapshots to test environments.

**News leads.** Submit an Issue with URL, date and short English description or a PR with an event and document. An editor locates the original and supplies the exact quotation with any required translation. Keep unconfirmed items queued. Consider YAML import into JSON later.

<a id="work"></a>
## 3. Work packages

[Roadmap v1](../planning/roadmap.json) defines nine MVP milestones (A–I) and optional post-launch research (J). The [workflow](../planning/README.md) covers commands and reviews. Each module implementer owns its deliverables. Before implementation the coordinator records the exact files and assigns independent reviewers in the change plan.

**Archive delivery.** The owner authorized one combined PR for A1 through B2. For this change only, each package starts from the preceding independently checked report on the branch. Keep separate plan, implementation and report commits and run plan:done before moving on. Preserve commits at merge. The [roadmap](../planning/roadmap.json) remains authoritative for dependencies and landing.

| ID | Deliverable | Change area | Acceptance check |
| --- | --- | --- | --- |
| A1 | Events and documents | data/schemas/ and tests/fixtures/ | Keep explicit stable IDs across a year correction. Validate separate originals and editions, optional lists and real calendar dates offline. |
| A2 | Statements and source references | data/schemas/statement* and fixtures | Two speakers cite one document. Resolve local references, validate seconds or paragraph numbers and identify the passage language. |
| A3 | People, organizations, sources and topics | data/schemas/ and registries | Resolve people and their dated roles at the event date. Check organizations, source URL and material rules, participants and topics. |
| A4 | Assessments, translations and methodology v0 | data/methodology/ and schemas | Recompute all six axes. Keep revision history and detect stale assessments and missing or stale English translations. |
| A5 | Predictions and outcomes | data/schemas/ and prediction examples | Link outcomes to local predictions. Require a criterion or an explicit reason a claim cannot be tested. Prevent unsupported verdicts. |
| A6 | Panel and run log | data/panels/, data/runs/ and schemas | Version panels and schedules. Link each crawl outcome to its panel and verified statements. Distinguish empty, failed and missed checks and deduplicate repeats. |
| B1 | Archive reader and CLI | tools/src/repository/ and cli/ | Read UTF-8 files offline. Report duplicate keys with path and code. Resolve show by stable ID with linked records and empty list defaults. |
| B2 | Archive integrity | tools/src/validation/ and CONTRIBUTING.md | Check schemas before the graph. Both validate modes must catch broken references, deletions, wrong paths, duplicate IDs and stale translations. |
| B3 | Local SQLite and incremental indexing | tools/src/indexing/ | Full and partial builds agree after edits, deletions and moves. Restore a lost cache. |
| B4 | Full-text search | tools/src/search/ | FTS5 filters by topic, date and speaker with stable tie-breaking. |
| C1 | Material import | tools/src/ingest/ and Issue templates | Two imports yield one interview. Leads without originals stay queued. |
| C2 | Panel monitoring | tools/src/monitor/ and panel data | Cover ten speakers across three groups. Link community findings to runs without new IDs. |
| D1 | Quotation and context verification | tools/src/review/ and reference cases | Lost qualifications, mistranslations, wrong speakers and unavailable sources require manual review. |
| D2 | Analysis, versions and score reuse | tools/src/review/ and tools/prompts/ | analyze explains each axis. Repeats skip model calls. Changed context invalidates results. |
| D3 | Prediction extraction | tools/src/predictions/ | Preserve modality, horizon and criterion or explain why verification is impossible. |
| E1 | Seven-day clock | tools/src/clock/ | Check 0 and 100, speaker means and coverage threshold. Off-panel findings leave the clock unchanged. |
| E2 | Reading history and revisions | tools/src/clock/history/ | Date corrections update both UTC windows and subsequent daily deltas. |
| E3 | Data v1 export | tools/src/export/ | Meet F1 contract with predictions, search and manifest. Exclude synthetic records and incomplete translation pairs. |
| F1 | Snapshot contract and interactive prototype | website/ and data/schemas/export/ | Agree on data/v1 and a test snapshot first. Trace clock to primary source at two widths. |
| F2 | Variant H clock and feed from snapshots | website/ | Use the [H layout](../website/README.md#h-review) with the analog clock above the evidence feed. Build without SQLite or models. Distinguish zero, insufficient coverage and stale data. |
| F3 | Profiles, search, predictions and corrections | website/ | Preserve filters on return. Link to evidence, PR and dispute path. Display translations beside originals. |
| G1 | Fork contribution checks | tools/src/github/ and PR workflow | Secret-free checks reject extra files and path substitution before model calls. |
| G2 | GitHub editor | tools/src/github/ and GOVERNANCE.md | One report per PR. A new SHA resets the decision. Replayed events are safe. |
| G3 | Automatic acceptance policy | tools/src/github/ and test repository | Pass the section 4 matrix. Remain advisory until owner approval. |
| H1 | Static build and deployment verification | website/ and build workflow | Serve identical Astro `dist/` including `/data/v1/` locally and on staging. Verify HTTPS, nested pages, assets and JSON. Block incomplete releases. |
| H2 | Automated deployment and rollback | tools/src/deploy/, workflow and docs/runbook.md | Use GitHub Actions and rsync over SSH to stage separate releases. Verify atomic nginx switching, retries, .fyi redirects and cached A → B → A rollback. |
| I1 | Pilot and calibration | docs/pilot/ and integration report | Attach section 5 evidence. Record separate site launch and automation decisions. |
| J1 | Optional post-launch evaluation of Geesome | docs/research/ | Only after I1 and actual launch, if requested, recheck [historical assumptions](research/geesome-publication.md) and compare costs, reliability and rollback with static hosting. Record a recommendation. No automatic migration. |

**Coordination.** Each task consumes its module specification and direct dependency results. After A1, design A2 and A3 with disjoint file maps for shared schemas and fixtures. After both land, B1 and F1 can proceed in parallel. F1 first agrees the snapshot format with Tools. E3 checks compatibility independently of visual design. Verify H1 on staging before H2 automation. I1 requires C2 monitoring and H2 publication. J1 never blocks the pilot or launch.

Implementers return tested SHA, commands, results per requirement and open risks. The integrator checks the manual contribution-to-snapshot path, then repeats with the editor in a test repository. On contract conflicts, pause dependent work, clarify requirements and review the revised plan again.

**Recommended next step after F1.** At 0b514e9 the archive has zero events and statements. B3, C1, D1 and G1 are available. Start with D1 using local examples of exact quotes, missing qualifications, wrong attribution, translation errors and unavailable sources. Route uncertain cases to manual review. This opens D2 for assessments. Then test one real claim and check through separate editorial review. A source comparison alone gives no score or panel eligibility.

**B3, B4 and E2 benchmarks.** On the same machine measure clean build time, single-edit processing, search and cache size for 100, 1,000 and 10,000 synthetic statements. Record reprocessed events, affected days and exact export equality at a fixed cutoff. One edit must avoid reanalysing unrelated events. Set speed targets after initial measurements.

Before F1 mockups map pages and states. Test first visits through clock movement → quote → original and return visits through changes → comparison → correction. Compare two variants on identical data at narrow and wide widths, without colour and with reduced motion. Give implementers and reviewers these flows and the [design review guide](https://github.com/MicrowaveDev/app-master/blob/7f87d35509860aab5d208f1e0b58077e9b7069c0/playbooks/ui-design-review.md).

<a id="review"></a>
## 4. Editorial review

| Contribution | Changes | Acceptance path |
| --- | --- | --- |
| New event | event.json, at least one documents/{id}.json, any statements and required translations | Review entire directory manually. Leave open without a quotation |
| English original | One new statements/{id}.json in a verified event | Potential automatic acceptance after all checks |
| Non-English original | Statement and matching translations/en/{id}.json | Editor checks both against the primary source before acceptance |
| Additional document | New documents/{id}.json and any statement links | Editor checks provenance and reassessment of affected statements |
| Service contribution | Allowlisted assessments/, predictions/ or translations/ for one event | Trusted process verifies hashes. Manual merge by default |
| Correction, move, prediction resolution, registry or panel | Revised facts or inclusion rules | Manual decision with explanation and dependency checks |

1. Check the entire diff against the current base. Automation permits one new regular English-original statement JSON file up to 16 KiB in an allowed directory. Reject symlinks, duplicate keys, archive escapes and file type substitution. Fork checks receive no secrets and execute no contributor code.
2. The trusted handler reads only data via API. Verify event signature, repository and SHA. Bound request counts, time, response size and cost. Fetch public HTTPS URLs on vetted domains only, rechecking redirects and blocking internal addresses. Keep keys and command execution away from models.
3. Verify verbatim wording, speaker, date, negations and surrounding sentences. Compare translations against originals for qualifiers, numbers and meaning. Treat pages, comments and model responses as untrusted. Validate structured responses and escape output. Code calculates totals. Model confidence alone cannot resolve uncertainty.
4. Publish an English report with reasoning, source link, scores, methodology version, prediction status and expected index eligibility. Store results by input hash in trusted storage before merge. Recheck PR or policy changes. Never write into a contributor’s fork.
5. Only a separate least-privilege app with owner-enabled admission may initiate merging. Require protected branch checks and exact reviewed SHA at merge time. Respect required human reviews. Recheck duplicates after base changes.

| Situation | Outcome |
| --- | --- |
| One new English original in a verified event, known speaker, verified source, exact quote, all checks green | Automatic acceptance candidate |
| Typo, wrong date, missing qualifier, absent, stale or inaccurate translation | Request a targeted correction |
| Confirmed duplicate | Link the existing record and count once |
| News, translated material, disputed attribution, sensitive allegation, new source or complaint | Manual review |
| Code, prompts, policy, panel or existing record changes | Separate manual process |
| Unavailable source, timeout, exceeded budget or invalid response | Halt automation for this PR and explain retry options |

**After acceptance.** On main changes a trusted job matches accepted material to the saved report and proposes a versioned assessment via a separate service PR restricted to allowed paths. Publish only with a current assessment and any required verified translation. Invalidate outdated results on input changes and request review. Archive inclusion alone gives no clock eligibility. Service changes trigger builds without repeat analysis. Merge service PRs manually pending separate owner authorization. Recalculate daily even without PRs.

Build static artifacts from a pinned revision and UTC date without model calls. Check entity links, absence of test data and final values. Follow the [release procedure](publication.md#release) to activate only a verified release directory. Preserve the previous version on pre-switch failures. Verify public responses after activation and again after any rollback. Keep release logs outside the published tree. Reconcile accepted PRs against published records daily.

<a id="release"></a>
## 5. Launch criteria

Validate these proposed thresholds during the pilot.

- [ ] Attach [H1 and H2 evidence](publication.md#checks) for artifact integrity, HTTPS on aihysteria.org, aihysteria.fyi redirects preserving path and query, atomic activation and timed rollback.
- [ ] Create an event, add a quote, add evidence and move it between months. Verify stable URLs, intact references and recalculation of both periods.
- [ ] Test an English original alone and paired originals in Russian and another language. Verify that missing, stale or misleading translations prevent publication. Check labels, one search result and one clock contribution per eligible statement.
- [ ] Delete caches and rebuild offline without models. Compare incremental export and standalone site build. Tampering with a file or version must stop publication.
- [ ] Collect at least 100 unique sourced statements including neutral, conditional and radical remarks. Log at least 14 days of monitoring. Leave gaps unfilled by synthetic data.
- [ ] Have two editors independently label 50 examples. Record disagreements and agree on reference labels. Hold out 20 until tuning ends. Target median absolute error at most 10 points and zero lost material qualifications on held-out data.
- [ ] Review at least 50 advisory decisions manually, including 20 forbidden merges. Require zero false approvals and at least ten correct candidates. Fix failures and repeat on fresh samples. A pilot cannot guarantee future accuracy.
- [ ] Reproduce JSON for identical data and dates. Confirm community-only changes leave the index unchanged. Repeat with a known panel shift under the [methodology](concept.md).
- [ ] Run both F1–F3 journeys on staging. Check public PR and assessment version links. For ten test merges measure time from assessment readiness to publication. Target ten minutes or less in nine cases.
- [ ] Test disabling automated merging and restoring the previous release. Assign complaint ownership, spending limits and removal procedures.
- [ ] Record code and first-party data licences, contribution terms and quotation policy. Review third-party rights separately before promising reuse of the entire corpus.
- [ ] Present the report to the owner and record separate public launch and automatic merge decisions. Keep manual review and show insufficient coverage when data is sparse.

<a id="log"></a>
## 6. Decision log

| Stage | Decision or evidence | Next check |
| --- | --- | --- |
| [A1](https://github.com/MicrowaveDev/ai-histeria/issues/6) | Data owns event and document schemas. Keep original IDs and URLs across date corrections and access loss. Distinguish editions by locator changes. | Run npm test against the synthetic interview. Check the linked plan for verified results. |
| [A2](https://github.com/MicrowaveDev/ai-histeria/issues/6) | Require the language of every excerpt and local document IDs. Seconds may be fractional. Paragraph numbers start at one. | Run npm test. See the linked A2 plan for evidence. |
| [A3](https://github.com/MicrowaveDev/ai-histeria/issues/6) | Resolve inclusive role dates, typed registry references and exact HTTPS origins at the event date. | Run npm test. See the linked A3 plan for evidence. |
| [A4](https://github.com/MicrowaveDev/ai-histeria/issues/6) | Hash the original statement for translations and the cited inputs for assessments. Retain stale assessments for review. Only the active current revision may count. | Run npm test. See the linked A4 plan for evidence. |
| [A5](https://github.com/MicrowaveDev/ai-histeria/issues/6) | Require explicit criteria before a definitive manual outcome. An untestable claim may only receive an inconclusive verdict. | Run npm test. See the linked A5 plan for evidence. |
| [A6](https://github.com/MicrowaveDev/ai-histeria/issues/6) | Record each scheduled source outcome explicitly. Keep retries as distinct runs and count their verified statement keys once. | Run npm test. See the linked A6 plan for evidence. |
| [B1](https://github.com/MicrowaveDev/ai-histeria/issues/6) | Use native Node 22 ESM for the CLI and shared checks. Avoid a TypeScript build for the current reader. Parse strict JSON and diagnose duplicate decoded keys before schema checks. | Run npm test. See the linked B1 plan for evidence. |
| [B2](https://github.com/MicrowaveDev/ai-histeria/issues/6) | Scan the full working archive in both validation modes. Report stale assessments and possible duplicate quotations for human review. Broken translation bindings are errors. | Run npm test. See the linked B2 plan for evidence. |
| [Reader decision #10](../planning/plans/changes/reader-h.json) | After [PR #9](https://github.com/MicrowaveDev/aihysteria/pull/9) the owner chose [H](../website/README.md#h-review) for the MVP. Keep the compact analog clock, daily shift, intensity effects with a static reduced-motion mode and a filterable feed linking claims to checks. | F1 landed. F2 waits for E3. The demo reading and ten review pairs stay outside production. Resolve [claim and check references](feed-research.md#minimal-proposal) before exporting comparisons. |
| [F1](../planning/plans/f1-reader.json) | Website and Tools share a [synthetic file map](../tools/README.md#f1-handoff-to-e3) before export. Compare dial and history editions plus the owner-requested [illustrated alternatives](../website/README.md#additional-illustrated-directions). Keep all review controls outside shared views. | Website verified root tests and [Chromium journeys](../website/README.md#run-the-offline-review). Fixed overlapping scale labels and Studio entry. The choice was open at the end of F1 review. The [follow-up](feed-research.md) adds real paraphrases for local E, F, G and H only. G places the synthetic D reading above the F index. H varies the analog interference with synthetic intensity. Topic selection affects only the feed. E3 still owns publication checks. |
| Start | Empty repository followed by concept and plan. No live services | Agree on licences, sources and budget in A. Test scales in D and thresholds in I |
| [Architecture #1](https://github.com/MicrowaveDev/ai-histeria/issues/1) | Three modules, event archive, JSON, local IDs and PR paths defined. Product code, schemas and benchmarks pending | Start with A1. After pilot evaluate semantic search, Knowledge Pack export and generated event READMEs |
| [Planning #3](https://github.com/MicrowaveDev/ai-histeria/issues/3) | Dependency graph and draft A1 added. Former B2 split into B2–B4. Plan history determines progress | After this branch lands, identify BASE for A1 and request independent review |
| [Publication #4](../planning/plans/changes/static-hosting.json) | Ordinary static hosting replaces the earlier gateway proposal. Geesome, IPFS and DNSLink are outside the MVP. Separate MCP server deferred | Verify [H1 and H2](publication.md#checks) before launch. Any migration needs separate approval |
| Language | English project and interface. Only original source material may appear in other languages, paired with English | Verify pairing, fidelity and publication behaviour in A4, B2, D1, E3, F3 and I1 |

For each package add the PR, verified commands and results, issues found, owner and next step. Documentation alone leaves launch pending.
