# F1 evidence desk

## Scope and reader map

The owner's follow-up to issue #8 adds a separate opt-in real reading list to the existing F1 review. It supersedes the synthetic-only restriction for the local feed comparisons alone. A–D retain the synthetic snapshot. E, F, G and H use English editorial paraphrases of public materials. Neither speakers nor findings receive a score. E and F use the alarm in the masthead. G and H use it once in a separate synthetic clock above the feed. None of the public evidence contributes to the reading. No enrollment, ingestion, publication or tracking.

| Screen | Purpose | Recovery |
| --- | --- | --- |
| feed | Scan a stream of paired summaries in E or a compact index with an adjacent reading pane in F, G and H. G adds the fixed demo reading, daily change and seven-day trend. [H](../website/README.md#h-review) shows the demo on an analog dial with a daily shift and a desktop trend. Filter by topic. | All restores the list. A failed local read has a retry action. |
| pair/{id} | Review both dated sources, method and limits. Open either publication in a separate tab. | Back retains the selected topic and reading position. A missing ID offers a route to the feed. |
| sources | Inspect the recurring discovery list and its distinct roles. | Return to the same feed. |

All four feed directions reuse the same records, evidence components, local navigation, network simulator, original alarm illustration and review bridge. Studio storage is separate per direction. External links require a reader action. The prototype performs no remote requests on entry.

## Fit with the existing archive

- **A1** can represent the initial publication and a later check as distinct events connected by relatedEventIds. Each keeps its own date, publisher, stable ID and document URL. Several references to the same experiment should stay together. The check is primary evidence of its own work even when it discusses a different source.
- **A2** requires a verbatim excerpt, speaker and precise reference. These paraphrases cannot become statements automatically. Verify the wording and locate the paragraph or interval in the correct edition before promotion. Preserve conditions and pair non-English wording with reviewed English.
- **A3** requires registered people, dated affiliations, organizations, topics and exact allowed origins and document types. An institutional author is not automatically a person. The discovery list grants no domain permissions.
- **A4–A6** cover versioned assessments, predictions, outcomes and monitored sampling. An independent experiment need not settle a prediction or change an assessment. No run or panel membership follows from this list.
- **B1–B2** resolve archive IDs and validate the graph. They do not establish independence, methodological equivalence or truth. This review file stays outside data/ and data/v1. Root validation should still find an empty production archive.

## Minimal proposal

The owner selected [H](../website/README.md#mvp-reader-decision) for the MVP. The ten local pairs remain unscored examples. An event link alone cannot identify the statement a study examines or whether the metrics match. D1 verifies wording and context. Editors still need to assess independence and comparability.

Keep the existing schemas. A curated pair can later point to two verified event/document keys, an optional statement key and its revision, plus an editorial relation, scope and limitation. Keep many checks per claim possible. Revisit the relation when either edition changes. Never infer a contradiction from different cohorts or test conditions. If a separate public relation becomes necessary, agree that projection with Tools before extending E3.

## Ten reading pairs

All summaries are editorial paraphrases. Dates are source publication or first preprint submission dates. The Blood entry uses the benchmark date. Comparisons are ordered by the check date, including an earlier estimate for energy. Independence here means a separate author team. A listing is not a funding or conflicts-of-interest audit.

### Is Blood Browser really 10× faster?

- **Claim** · [Blood Browser](https://github.com/context-dot-dev/blood-browser/blob/v0.1.14/docs/BENCHMARKS.md#our-own-test-pages) · 2026-12-25 · Our own test pages · v0.1.1 measurements in v0.1.14. Blood reported a median 18 ms for a WebDriver session and shop checkout. Headless Chromium took 185 ms.
- **Replay and stress test** · [Steve Sewell · Agent-Native](https://www.agent-native.com/articles/is-blood-really-faster-than-rust/) · 2026-12-31 · How we tested · Browsers and recordings. After setup, Blood still won the checkout, 13.9 ms to 100.2 ms. Chromium pulled ahead on a dashboard with a million orders.

The 20-run shop benchmark included starting Chromium while Blood was already running. A different workload changes the result. Neither test isolates programming language speed.

The [companion video](https://youtu.be/OxbTAJZmtjg) is from the same reviewer. The analysis uses the written article only.

### Would maintainers accept passing patches?

- **Claim** · [OpenAI](https://openai.com/index/introducing-gpt-5/) · 2025-08-07 · Coding · benchmark notes. OpenAI reported 74.9% for GPT-5 on SWE-bench Verified, using a fixed set of 477 tasks.
- **Maintainer review** · [METR](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/) · 2026-03-10 · Summary and Agent Runs. Four maintainers reviewed 296 agent patches across three repositories. Roughly half of passing submissions still needed changes.

The reviews pooled models including GPT-5 and allowed no iteration. They test what a passing score means, without revising the model’s score.

### Do AI summaries send publishers more clicks?

- **Claim** · [Google Search](https://blog.google/products-and-platforms/products/search/generative-ai-google-search-may-2024/) · 2024-05-14 · Section on publisher traffic. Google said a page linked in an AI Overview received more clicks than the same page would as a traditional result for that query.
- **Traffic study** · [Pew Research Center](https://www.pewresearch.org/short-reads/2025/07/21/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/) · 2025-07-21 · Analysis of browsing by 900 US adults. In March 2025, traditional results drew clicks on 8% of visits with summaries and 15% without.

Pew compared visits across queries. Google compared a specific page for the same query. The two percentages cannot decide the page-level claim.

### Does AI make developers faster?

- **Claim** · [Peng et al.](https://arxiv.org/abs/2302.06590) · 2023-02-13 · Abstract. In a controlled task, developers with Copilot built a JavaScript HTTP server 55.8% faster than the control group.
- **Field experiment** · [METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) · 2025-07-10 · Study summary. Across 246 issues, 16 experienced contributors took 19% longer when allowed to use AI in their own repositories.

The tools, experience levels and work differed. The second study tests how far a speedup might generalize.

### Where does reasoning break down?

- **Claim** · [Shojaee et al.](https://arxiv.org/abs/2506.06941) · 2025-06-07 · The Illusion of Thinking · Abstract. The researchers reported that reasoning models reached zero accuracy beyond certain puzzle complexities.
- **Follow-up experiment** · [Dellibarda Varela et al.](https://arxiv.org/abs/2507.01231) · 2025-07-01 · Abstract. Hanoi failures persisted around eight disks with stepwise prompts. Some solvable river crossings worked even above 100 pairs.

The follow-up preprint changed prompts and puzzle configurations. Two tasks cannot establish a general reasoning ceiling.

### How much time does Copilot save at work?

- **Claim** · [Microsoft WorkLab](https://www.microsoft.com/en-us/worklab/work-trend-index/copilots-earliest-users-teach-us-about-generative-ai-at-work/) · 2023-11-15 · Early-user survey. Early Microsoft 365 Copilot users reported saving an average of 14 minutes per day.
- **User surveys** · [UK Government Digital Service](https://www.gov.uk/government/publications/microsoft-365-copilot-experiment-cross-government-findings-report/microsoft-365-copilot-experiment-cross-government-findings-report-html) · 2025-06-02 · Time savings. Civil servants’ survey answers implied 26 minutes a day. The calculation used range midpoints and capped the highest category at 60 minutes.

Both estimates rely on self-reporting in different groups. Neither establishes net output or improvement between surveys.

### How much power goes into a prompt?

- **Claim** · [Sam Altman](https://blog.samaltman.com/the-gentle-singularity) · 2025-06-10 · The Gentle Singularity · paragraph on energy. Altman put the average electricity consumption of a ChatGPT query at about 0.34 watt-hours.
- **Earlier estimate** · [Epoch AI](https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use) · 2025-02-07 · Discussion. Epoch estimated about 0.3 watt-hours for a typical GPT-4o text query. Longer inputs raised the estimate sharply.

The engineering estimate predates the statement. A typical short request and an average across all ChatGPT traffic are different quantities.

### Top 10% of which exam takers?

- **Claim** · [OpenAI](https://arxiv.org/abs/2303.08774) · 2023-03-15 · GPT-4 Technical Report · Abstract. OpenAI placed GPT-4 near the top tenth of test takers on a simulated bar exam.
- **New comparison group** · [Eric Martínez](https://link.springer.com/article/10.1007/s10506-024-09396-9) · 2024-03-30 · Abstract. Using Illinois data from a July sitting, Martínez placed the overall result below the 69th percentile.

Changing the comparison group changes the rank. This analysis did not retest GPT-4 or overturn the passing score.

### Can an accurate transcript invent sentences?

- **Claim** · [Radford et al. · OpenAI](https://arxiv.org/abs/2212.04356) · 2022-12-06 · Abstract. Whisper approached human accuracy and robustness in the authors’ speech recognition evaluations.
- **Error analysis** · [Koenecke et al.](https://arxiv.org/abs/2402.08021) · 2024-02-12 · Abstract. About 1% of transcripts in this sample contained invented phrases or sentences.

The sample included speakers with aphasia and controls. This rate applies to the sample. Overall accuracy and invented phrases measure different things.

### How close are predictions to experiments?

- **Claim** · [DeepMind](https://deepmind.google/blog/alphafold-a-solution-to-a-50-year-old-grand-challenge-in-biology/) · 2020-11-30 · Results from the CASP14 assessment. DeepMind reported a median accuracy score of 92.4 GDT across CASP14 targets, above the informal 90 threshold for experimental competitiveness.
- **Independent comparison** · [Terwilliger et al.](https://www.nature.com/articles/s41592-023-02087-4) · 2023-11-30 · Abstract. Many predictions closely matched experimental maps. Some high-confidence predictions still missed important details.

The authors used different data and measures. They did not recalculate the original competition score.

## Recurring discovery sources

These are candidates for periodic reading. No polling is enabled. Recheck authors, dates, methods and publisher relationships for each new lead.

| Channel | Role | Look for |
| --- | --- | --- |
| [arXiv · AI](https://arxiv.org/list/cs.AI/recent) | Discovery | AI preprints |
| [arXiv · Language](https://arxiv.org/list/cs.CL/recent) | Discovery | Speech and language preprints |
| [Hugging Face Papers](https://huggingface.co/papers) | Discovery | Daily paper leads |
| [MIT News](https://news.mit.edu/topic/artificial-intelligence2) | Discovery | University research leads |
| [IEEE Spectrum](https://spectrum.ieee.org/topic/artificial-intelligence/) | Discovery | Engineering reporting |
| [Simon Willison](https://simonwillison.net/tags/ai/) | Discovery | Tool experiments |
| [METR](https://metr.org/blog/) | Evaluation | Agent studies |
| [Epoch AI](https://epoch.ai/gradient-updates) | Evaluation | Compute and adoption estimates |
| [ARC Prize](https://arcprize.org/blog) | Evaluation | Benchmark methods |
| [Ai2](https://allenai.org/research) | Evaluation | Open model evaluations |
| [Agent-Native](https://www.agent-native.com/articles/) | Evaluation | Developer field tests |
| [Stanford HAI](https://hai.stanford.edu/news) | Evaluation | AI Index and social impacts |
| [Pew Research Center](https://www.pewresearch.org/topic/internet-technology/artificial-intelligence/) | Evaluation | Surveys and browsing data |
| [UK AI Security Institute](https://www.aisi.gov.uk/blog) | Evaluation | Capability assessments |
| [IEA](https://www.iea.org/topics/artificial-intelligence) | Evaluation | Energy demand analysis |
| [OpenAI](https://openai.com/news/research/) | Original research | Model reports and releases |
| [Google DeepMind](https://deepmind.google/blog/) | Original research | Research demonstrations |
| [Apple Machine Learning](https://machinelearning.apple.com/research/) | Original research | Model and reasoning studies |
| [Anthropic](https://www.anthropic.com/research) | Original research | Capabilities and evaluations |
| [GitHub](https://github.blog/news-insights/research/) | Original research | Developer surveys and experiments |
| [Microsoft Research](https://www.microsoft.com/en-us/research/blog/) | Original research | Workplace and systems research |
| [Google Search](https://blog.google/products-and-platforms/products/search/) | Original research | Product claims and traffic |
| [Meta AI](https://ai.meta.com/blog/) | Original research | Model releases |
| [Microsoft WorkLab](https://www.microsoft.com/en-us/worklab/) | Original research | Workplace surveys |

The [review dataset](../website/review.json) supplies both layouts. The [reader instructions](../website/README.md#evidence-feed-review) cover local access.

## Access checks

The direct publisher page for the AlphaFold comparison replaces a PubMed record that blocked automated Chromium. OpenAI's original GPT-5 article responded to an HTTP read but returned 403 to automated Chromium. The reading list keeps the original publisher link. Access may depend on the visitor's browser. The summaries and locators remain available offline.
