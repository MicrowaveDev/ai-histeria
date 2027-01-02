# Website · Public archive

[Tools](../tools/README.md) prepares a dated UTC snapshot. The static site builds from it without access to the Git tree, SQLite, models or editorial secrets.

| Files under data/v1/ | Contents |
| --- | --- |
| manifest.json | Format version, archive SHA, snapshot date, methodology and panel versions, files and checksums |
| clock.json, history.json | Reading or reason for its absence, coverage, changes and links to contributing records |
| events/{eventId}.json | Participants, documents and statement links |
| statements/{eventId}/{statementId}.json | Original, language, locator, context, required English translation where applicable, assessment, sources, PR and dispute path |
| people/{personId}.json, predictions.json | Speaker history and testable predictions |
| search/index.json | Public search and filter cards |

Use English for navigation, headings, explanations, filters, accessibility labels and metadata. Wherever a non-English excerpt appears, including search results and previews, show the original and a clearly labelled English translation together. Use the correct `lang` for each passage. If space is limited, use an English editorial summary linking to the pair. Follow the [language policy](../README.md#language-policy).

Display values computed by Tools, which owns the formula and sampling rules. Distinguish low coverage, missing data, stale snapshots and zero scores. Halt the build and retain the previous snapshot on incompatible versions, missing references, incomplete translation pairs or checksum failures.

Test navigation from a clock change to its source and back, direct links by stable ID, retained filters and accessibility without colour or animation. See [F1–F3 and H1–H2](../docs/mvp.md#work).

## Public URLs

H1 will build a portable Astro `dist/` with static pages, assets and the snapshot under `/data/v1/`. Verify the same files locally and on staging without server credentials during the build.

Use `https://aihysteria.org/` as the canonical origin. In H2, verify the HTTPS redirect from `aihysteria.fyi` preserving paths and queries. Include index.html at the root of dist and in each nested page directory. Test asset loading by domain, `/data/v1/clock.json` and a tab left open during an update. See the [delivery architecture](../docs/publication.md#architecture).

## MVP reader decision

After [PR #9](https://github.com/MicrowaveDev/aihysteria/pull/9) the owner chose [H](#h-review) for the MVP. The reviewed entry was [feed](http://127.0.0.1:4179/?v=H#feed) at revision `db992b56c1c4`, with `pair/{id}` and `sources` for evidence. A–G remain comparison material. The [decision](../planning/plans/changes/reader-h.json) records the owner’s choice outside Studio. It grants no editorial or release approval.

F2 will use E3 snapshots for the compact analog clock, daily shift and filterable feed. Keep the intensity effects static under reduced motion. The synthetic reading and review list stay local. The clock-to-source and correction journeys below remain delivery requirements.

## F1 reader map

A reader following a change in the rhetoric of selected speakers wants to check exactly what someone said. A returning reader needs the grounds for a revision and a way to challenge it. There are no existing product views. Both directions share the same public evidence, route components, labels and actions. A leads with an instrument and story, B with a time series and reading column. No accounts, permissions, filters or concurrent writes.

| Screen ID | Entry and purpose | Action and recovery |
| --- | --- | --- |
| clock | First visit, dated signal and coverage | Follow the quote or inspect changes. Retry a failed read |
| quote/{eventId}/{statementId} | Exact statement, role, context and score | Inspect original or return to reading |
| original/{eventId}/{statementId} | Verify speaker and qualifications in the numbered passage | Back to the quote |
| changes | Returning visitor, daily shift and editorial update | Compare revisions or return to clock |
| compare | What changed and why | Prepare a correction or return to changes |
| correction | Check the target and enter grounds | Save locally, retry with text intact, or return to comparison |
| saved | Inspect retained note | Edit or return to comparison |

Hash routes restore on reload. Unknown records show a recovery link. The preview adapter owns history and transient note state. Navigation retains drafts in the mounted reader. Reload or Studio reset clears them. No network submission. The original is a fictional local transcript. Studio owns review notes separately.

### Run the offline review

Use Node 22.21 or later in the 22 series. From the repository root run

```sh
npm ci
npm test
cd website
npm ci
npx playwright install chromium
npm run build
npm test
npm run preview
```

Install dependencies and the matching browser before going offline. The preview serves website/dist on loopback port 4179. This directory contains synthetic examples and a separate unscored public reading list for local review only. Never deploy it. Only src/ contains reusable presentation. The website lock pins the Studio package separately from root planning.

| Direction | Standalone | Studio |
| --- | --- | --- |
| A | [Clock](http://127.0.0.1:4179/?v=A#clock) | [Review A](http://127.0.0.1:4179/studio.html?v=A#clock) |
| B | [Clock](http://127.0.0.1:4179/?v=B#clock) | [Review B](http://127.0.0.1:4179/studio.html?v=B#clock) |

Replace the hash with any screen ID above. Use quote/2026-06-18-work-forum/desk-jobs or original/2026-06-18-work-forum/desk-jobs for the featured statement. Append &network=error before the hash for one failed read. In Studio use network simulation after entering correction for a failed save. Review each direction separately at matched widths. The stock Studio shell uses Russian controls outside the English viewport. Use its feedback panel to download JSON for each project before rebuilding. Retain the revision and screen IDs with the owner's explicit decision. Neither tests nor imported notes authorize a selection.

### Evidence and limits

- Independent visual first pass at 320, 390 and 1440 px saw headline, instrument and quote in A and time, chart and story in B on phones. A's needle and labels initially collided. A wider gap in the scale and a split dashed needle cleared all three marks on recheck.
- Independent UX first pass mistook B for live UTC and looked to the chart for evidence. We labelled the symbolic reading and moved the quote action above the explanation on narrow B. At 390 and 1440 the reviewer traced both directions to the exact qualified wording and recovered the local note. Comparison now includes an expandable primary passage.
- Self-check in Chromium at 320, 390 and 1366 px, 844 px high, covers both entries and both directions with grayscale and reduced motion. The initial empty Studio hash landed on an unavailable record. A clean open now starts at clock. The browser test checks direct Back focus and scroll, unknown records, failed reads, Studio save failure and reset during delay. Set CAPTURES to an absolute directory for standalone screenshots.
- Small dial labels at 320 have a larger text equivalent. Short screens can require scrolling. No native keyboard, screen reader, real-reader study, production parity or live publishing check. A emphasizes the immediate story and B emphasizes the recent series. The owner had not chosen a direction during A/B review.

### Additional illustrated directions

The owner requested another exploration inspired by a robot explainer and [Codex Resets](https://codex-resets.com/). Both reuse the reader map above. The clock scene now also supports selecting a history day in C and D. The choice changes the historical readout only. It survives the evidence round trip until reload or reset. Each Studio project has separate feedback. The original illustrations stay still.

| Direction | Standalone | Studio |
| --- | --- | --- |
| C · Score explainer | [Clock](http://127.0.0.1:4179/?v=C#clock) | [Review C](http://127.0.0.1:4179/studio.html?v=C#clock) |
| D · Daily tracker | [Clock](http://127.0.0.1:4179/?v=D#clock) | [Review D](http://127.0.0.1:4179/studio.html?v=D#clock) |

Independent visual review saw the movement and robot pair first in C, and time and alarm in D. The initial D alarm obscured the year at 320 px and history dates wrapped unevenly at 390. Moving the alarm below the date and splitting month and day fixed both in Chromium. Independent UX review found the quote versus panel scores ambiguous. C now labels old and new quotes separately from the panel. D names the driver beside the quote action. Its three statistics are static. The clock in C may require scrolling on a phone.

The outgoing score and individual averages in C illustrate the fixed reason text in this snapshot. They are editorial examples, not a general calculation. Future exports need structured contributions for arbitrary comparisons. The choice was still open during C/D review.

### Evidence feed review

The owner added four feed directions after the initial F1 comparison. Use the same build and server commands. The [research notes and page map](../docs/feed-research.md) explain the ten pairs, recurring sources and future archive mapping.

| Direction | Standalone | Studio |
| --- | --- | --- |
| E · Paired cards | [Feed](http://127.0.0.1:4179/?v=E#feed) | [Review E](http://127.0.0.1:4179/studio.html?v=E#feed) |
| F · Headline index | [Feed](http://127.0.0.1:4179/?v=F#feed) | [Review F](http://127.0.0.1:4179/studio.html?v=F#feed) |
| G · Compact demo clock and headline index | [Feed](http://127.0.0.1:4179/?v=G#feed) | [Review G](http://127.0.0.1:4179/studio.html?v=G#feed) |
| H · Analog interference and headline index | [Feed](http://127.0.0.1:4179/?v=H#feed) | [Review H](http://127.0.0.1:4179/studio.html?v=H#feed) |

Use #pair/blood or #sources for a direct start. E shows both summaries inline. In F, G and H, selecting a desktop headline changes the adjacent preview. At 850 px and below a headline opens the comparison directly. Restrict the topic to Impact, open the second result and return. The filter and selection survive local navigation. Reload or Studio reset clears them. Only explicit outbound links open public pages. Real editorial paraphrases are review-only. They never enter the archive or the symbolic clock.

The independent visual first pass found a compressed heading, a detached mobile alarm and wrapping row numbers. The UX reviewer expected row selection to update the right panel. Rechecked corrected type, masthead, nonwrapping numerals, selection and the contextual limits beside each comparison. Small screens require scrolling in E to reach the action. The index in F prioritizes scanning. The choice was still open during E/F review.

### G review

The compact clock uses D's alarm and synthetic June 12–18 sample above F's feed. The sparkline shows the relative movement of seven readings, with the exact times available in its accessible description. The demo remains unchanged when readers filter or select news. It is absent from the source directory and pair details. Feedback belongs to the separate hysteria-f1-G project.

Independent visual and UX first impressions separated the clock from the public comparisons. The relative label “Yesterday” confused readers alongside later publication dates. The revision gives the previous date and explains midnight. Mobile checks also led to a shorter chart caption and more room for its type. The independent walkthrough verified Impact → second comparison → return at 390 and 1440 px. At 320, 390 and 1366 px, the browser check requires two complete headlines in the initial viewport, including the shorter Studio iframe. Shorter screens may show fewer headlines. The choice was still open during G review.

### H review

H keeps G’s unscored feed. Only the synthetic reading drives the alarm. The owner requested increasing interference toward midnight. The owner later selected this direction for the MVP.

| Intensity | Appearance | Preview | Studio |
| --- | --- | --- | --- |
| 0–25 | Quiet | [20](http://127.0.0.1:4179/?v=H&level=20) | [Review 20](http://127.0.0.1:4179/studio.html?v=H&level=20) |
| 26–50 | Glow | [40](http://127.0.0.1:4179/?v=H&level=40) | [Review 40](http://127.0.0.1:4179/studio.html?v=H&level=40) |
| 51–75 | Dark dial with displaced bands | [64](http://127.0.0.1:4179/?v=H&level=64) | [Review 64](http://127.0.0.1:4179/studio.html?v=H&level=64) |
| 76–90 | Redder, wider breaks | [83](http://127.0.0.1:4179/?v=H&level=83) | [Review 83](http://127.0.0.1:4179/studio.html?v=H&level=83) |
| 91–100 | Maximum breaks and casing tremor | [96](http://127.0.0.1:4179/?v=H&level=96) | [Review 96](http://127.0.0.1:4179/studio.html?v=H&level=96) |

Omit level to use clock.intensity (64). Invalid values fall back to the snapshot. A scenario shifts the seven demo readings together, clamps each to 0–100 and recomputes time at nine seconds per point. At zero the last two readings coincide. The archive, reading list and filters stay independent. Studio keeps feedback separate by scenario.

The hands account for seconds. Exact times are available to screen readers. Narrow layouts omit the trend. Reduced motion keeps the interference static. Independent first impressions highlighted the yellow shift and the separation from the feed. Reviewers had difficulty distinguishing the hands and identifying the comparison period. The revision strengthens hand contrast and names both dates. Near midnight the hands naturally overlap. A follow-up at 390 and 1440 px verified filter, selection, focus and return at 64 and 96.
