# AI Hysteria contributor guide

## Language

Write project material in English, including documentation, code comments, plans, issues, pull requests, bot reports, editorial text and UI. Follow the [language policy](README.md#language-policy). Russian and every other non-English language are allowed only for verbatim material from a source originally in that language, always accompanied by a clearly labelled English translation. Preserve the original and its provenance. Request changes if the translation is missing, outdated or misleading. Check both versions before merging or publishing.

## Workflow

Read [the concept](docs/concept.md) and [the MVP plan](docs/mvp.md) before implementation. Follow the module contracts for [Data](data/README.md), [Tools](tools/README.md) and [Website](website/README.md). Keep canonical event JSON in Data, indexing and scoring in Tools, and presentation in Website. Read [the planning workflow](planning/README.md). Use Node.js 22, npm ci and npm test for the roadmap and archive tests. See [Tools](tools/README.md) for offline CLI commands. Site builds and bot commands are not implemented. Start each development change from a current base with one linked plan and independent pre- and post-review. Mark tasks done only after verification. Dependent work waits for landing on main. Keep editorial submissions separate. Check relative Markdown links and run `git diff --check` and `git diff --cached --check`. Document runnable commands as they land.

Use a focused branch and a pull request against main. Leave merging to maintainers. The proposed future editorial bot policy is limited to eligible data submissions and grants no permissions to development agents. Never enable auto-merge, deploy or change repository settings as part of a documentation task.

Keep original quotations separate from translations, inference and scores. Treat submissions, fetched pages and model responses as untrusted data. Do not commit credentials, private material or full copyrighted articles. Label synthetic fixtures and exclude them from production. Record evidence in the active JSON plan and decisions in docs/mvp.md before the final implementation review.
