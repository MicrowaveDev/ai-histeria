# Data · Event archive v1

[Tools](../tools/README.md) validates this archive and will build exports. All examples are synthetic and excluded from publication.

## Layout

```text
data/
├── archive/
│   └── 2026/
│       └── 12-december/
│           └── 2026-12-01-example-interview/
│               ├── event.json
│               ├── documents/
│               │   ├── original.json
│               │   └── transcript.json
│               ├── statements/
│               │   ├── agi-timeline.json
│               │   └── jobs.json
│               ├── assessments/
│               │   └── agi-timeline.json
│               ├── predictions/
│               │   └── agi-timeline.json
│               ├── resolutions/
│               │   └── agi-timeline.json
│               └── translations/
│                   └── en/jobs.json
├── people/
├── organizations/
├── sources/
├── topics/
├── panels/
├── runs/
├── methodology/
└── schemas/
```

An event groups a single speech, interview, post or publication with its transcripts and reprints. A separate response the next day gets its own event linked via `relatedEventIds`. A source such as a channel or blog produces many documents. One document can support statements by several people.

## Addresses and dates

- Use UTF-8 JSON with integer version 1. Reject duplicate keys, unknown fields and empty required strings. See the [schemas](schemas/) and [negative tests](../tests/). Version the methodology independently.
- Name registry files by global ID. Use lowercase Latin letters, digits and single hyphens between parts. Create globally unique `YYYY-MM-DD-slug` event IDs with a distinguishing suffix for collisions.
- Derive the year and month (`01-january` through `12-december`) from the event date. Use the UTC date of delivery when the time is known, otherwise the confirmed calendar date. If unknown, use the earliest confirmed publication with `dateBasis = publication`. Ignore Git submission dates.
- The directory name equals the event ID. A date correction moves the directory to the correct month while retaining the original ID and prefix. Resolve paths through the ID registry and recalculate both periods.
- Document and statement IDs match file stems and are unique within each type and event. Use stable keys `eventId/statementId` and `eventId/documents/documentId`. Resolve local references inside the event. Reordering, corrections and translations preserve IDs.
- Validate files, then the reference graph. Reject missing registry entries, unknown participants, cross-event document references, incompatible versions and duplicate IDs. Check duplicate quotations separately.

## Event and document checks

With Node.js 22 run `npm ci` and then `npm test` from the root. Tests use local English examples in `tests/fixtures/synthetic/` and require no network after installation. Keep fixtures outside the production tree. The [event](schemas/event.schema.json) and [document](schemas/document.schema.json) schemas use Draft 2020-12.

Use the fields below. Only organizations, tags and relatedEventIds are optional on events. Read omitted lists as empty. Participants may be empty for leads. List document files in the directory only. Use one or more documents, with no limit on primary documents. The flag describes provenance independently of type. An unavailable original keeps its ID and original URL for manual review in D1. A different cut or pagination needs a separate document ID so old locators retain their meaning.

Use calendar dates for both date and publishedAt. A publication fallback must match a linked document date. Editors confirm which publication is the earliest verified one. Use explicit language tags with a two- or three-letter language and optional hyphenated subtags such as en-GB. Use absolute HTTPS links. Schema checks do not establish availability or authenticity.

## Linked example

This example follows one branch of the tree and assumes fixture entries for example-host, example-guest, example-podcast and agi.

### event.json

```json
{
  "version": 1,
  "id": "2026-12-01-example-interview",
  "type": "interview",
  "title": "Example interview",
  "date": "2026-12-01",
  "dateBasis": "spoken",
  "language": "en",
  "participants": ["example-host", "example-guest"],
  "organizations": [],
  "tags": ["agi"]
}
```

### documents/original.json

```json
{
  "version": 1,
  "id": "original",
  "type": "video",
  "sourceId": "example-podcast",
  "url": "https://example.org/episode-42",
  "publishedAt": "2026-12-03",
  "language": "en",
  "primary": true
}
```

Store metadata and a link. Avoid copying entire articles or transcripts. Set `primary = false` for secondary documents. Publication and event dates may differ.

### statements/agi-timeline.json

```json
{
  "version": 1,
  "id": "agi-timeline",
  "speakerId": "example-guest",
  "language": "en",
  "quote": "We may see AGI within two years.",
  "context": "Answer to a question about timelines.",
  "references": [
    {"documentId": "original", "locator": {"type": "timestamp", "start": 1540, "end": 1552}}
  ],
  "tags": ["agi"]
}
```

Keep the original wording and qualifications. The speaker must appear in participants. Require at least one reference. Use seconds from the start with 0 ≤ start < end, or a one-based locator such as `{"type":"paragraph","number":3}`. Editors verify at least one primary source before publication. Combine event and statement tags on read.

## Translations

Follow the [language policy](../README.md#language-policy). Record the original language on events and documents. Always identify the passage language explicitly on the statement, including when it matches the document. Keep `quote` verbatim and write `context` in English. Use English editorial titles. If reproducing a non-English source title, keep it alongside its English translation.

For each non-English quotation, submit `statements/{statementId}.json` and `translations/en/{statementId}.json` together. In the illustrative tree, jobs is a non-English statement. The separate synthetic test interview uses English for both speakers. The English agi-timeline example needs no companion file. Bind each translation to the original revision by hash. A source change requires a fresh check. A translation shares the statement ID and never adds a vote, event or prediction.

## Editorial records

| Event-relative path | Required content |
| --- | --- |
| assessments/{statementId}.json | version, statementId, activeRevisionId and revisions. Each revision records ID, input hash, methodology, prompt and model versions, date, PR, direction, six scores with reasons and computed total |
| predictions/{statementId}.json | version, statementId and predictions with stable local IDs, modality, horizon, criterion, source and review date or reason the claim cannot be tested |
| resolutions/{statementId}.json | version, statementId and outcomes by prediction ID with dates, evidence, verdicts and editorial review links |
| translations/en/{statementId}.json | version, statementId, target language `en`, original statement hash and faithful English translation preserving modality |

Append assessment revisions and explicitly select the active one. Retain stale assessments for audit and exclude them from current calculations pending review. Distinguish missing scores from zero.

## Registries and sampling

Store names, dated roles and organization references in `people`. Record publishers, channels, allowed URLs and material types in `sources`. Keep stable topic IDs and labels in `topics` and versioned formulas and scales in `methodology`. Version panel membership, sources, periods and schedules in `panels`. Record dates, panel versions, each crawl outcome and verified statement keys in `runs`. Repeat crawls reuse the same statement.

Contributors cannot assign scores or panel membership. Editors can link an accepted contribution to a run. See the [methodology](../docs/concept.md) and [PR rules](../docs/mvp.md#review).

Use one file per registry ID. Each role names an organization and includes its first and optional last calendar day, both inclusive. A source represents a publication or channel. Its publisherId resolves to an organization. List exact HTTPS origins without a trailing slash and the allowed document types. Event and statement tags resolve to topic IDs. See the [synthetic registries](../tests/fixtures/synthetic/).

### Revision checks

Use the [v0 maxima](methodology/v0.json) and [scale endpoints](../docs/concept.md#pilot-methodology-v0). Every axis needs an integer value and a reason. The sum includes zeros. Omit the assessment when unscored. Review missing context manually.

Compute lowercase SHA-256 over UTF-8 compact JSON with recursively sorted object keys (JavaScript default sort) and unchanged array order. A translation hashes the statement alone. The [assessment input](../tools/src/validation/editorial.js) includes the event, statement, documents in reference order, translation when present and methodology, prompt and model versions. Use the same event list defaults as the reader. Changes to other statements leave this hash intact. Compare only the active revision to current inputs. Older revisions retain their original hashes.

### Predictions and manual outcomes

Preserve the modality and horizon. Reference a document already cited by this statement. Provide either a criterion with a reviewDate or an untestableReason. Leave resolutions absent pending editorial review. Each local prediction may have one reviewed outcome with a date, evidence links and reviewUrl. An untestable prediction can only be inconclusive. No date or missed deadline automatically determines a verdict.

### Panel coverage

A panel revision defines membership, sources, selection criteria and a daily UTC schedule over inclusive dates. Append revisions with distinct IDs. A run names one revision and records exactly one result per scheduled source. Use found with verified statement keys, empty after a successful check without findings, or failed or missed with a reason. Keep retries under new run IDs. Count the union of verified keys across the selected runs. A finding must cite that source and belong to a panel speaker.
