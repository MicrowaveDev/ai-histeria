# AI Hysteria


**Humans make predictions. AI keeps receipts.**

An open archive of public statements about AI. Trace the clock back to the original words, inspect the review and revisit predictions when they come due. This repository currently contains versioned data contracts, an offline reader and the MVP roadmap. The bot, clock and website are not live yet.

## Language policy

English is the project language. Write documentation, plans, issues, pull requests, code comments, interface copy, summaries, context, analysis and review reports in English.

The only exception is original source material. For example, a Russian quotation is allowed only if the speaker or author originally used Russian. **Include the original and a clearly labelled English translation together** in the submission and wherever the excerpt appears publicly. Apply this rule to every non-English language, including original titles and passages in mixed-language sources. English originals need no translation.

Link to the original and identify the passage and its language. Preserve qualifiers, uncertainty, negations, figures and dates. Never present a translated report as the speaker’s original words. If you only have a link, submit it as a lead with an English description. If a translation is missing, inaccurate or outdated, request a correction before accepting or publishing the excerpt. See the [archive format](data/README.md#translations) and [review rules](docs/mvp.md#review).

## Project guide

- [Concept and methodology](docs/concept.md) explains the clock and its sample.
- [Roadmap and commands](planning/README.md) covers dependencies, next steps and plan checks.
- [MVP plan](docs/mvp.md) follows a contribution from submission through release and rollback.
- [Static publication](docs/publication.md) describes how GitHub Actions will deliver an Astro build to an ordinary nginx server over SSH with rsync and roll back a failed release.
- [Contributor guide](AGENTS.md) defines automation limits and verification steps.

## Three modules

| Module | Responsibility |
| --- | --- |
| [Data](data/README.md) | Chronological JSON archive in Git, registries, schemas and relationships |
| [Tools](tools/README.md) | CLI and library for PR validation, SQLite, analysis, clock calculations and export |
| [Website](website/README.md) | Static site built from the published snapshot |

Changes flow through Data → Tools → Website in one repository. Reviewed assessments return to Data in separate pull requests. Git holds the inputs needed to rebuild caches and releases. Run `npm ci` and `npm test` at the root on Node.js 22 to check planning and data contracts. See the [offline reader](tools/README.md) for usage.

In the first planned workflow, a contributor submits evidence in a pull request, an agent posts its reasoning and the site rebuilds from Git after acceptance and review. Discuss the methodology and plan in [Issues](https://github.com/MicrowaveDev/ai-histeria/issues).
