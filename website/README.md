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
