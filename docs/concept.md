# AI Hysteria · Concept

## Why revisit a statement?

After a widely discussed interview, a reader wants to check the exact words. Six months later a journalist wants to know whether the deadline moved. A researcher needs the same data to reproduce the calculation. One public archive with a Git history serves all three.

The clock measures the intensity of rhetoric among selected speakers. It cannot estimate disaster risk, the arrival of AGI, the truth of a claim or public opinion. Editorial headlines can be playful. Scores describe wording and imply nothing about anyone’s mental health.

## What belongs in the archive?

The [event archive](../data/README.md) groups documents and statements by event, year and month. A video, transcript and review of one remark supply multiple references for a single record. A later discussion gets a linked event.

- **Statement** — an original excerpt with speaker, date of delivery or publication, language, link and locator. Preserve conditions, qualifications and context. Pair every non-English excerpt with a labelled English translation under the [language policy](../README.md#language-policy).
- **News** — a lead submitted as a link and short English description. Keep it queued until the original is found. Never attribute a reporter’s paraphrase as direct speech.
- **Prediction** — a future claim. To test it, record an event, horizon, predefined criterion and follow-up source. Explain why vague claims cannot be resolved.
- **Assessment** — a versioned editorial analysis tied to an exact quotation revision. Corrections create new revisions and leave superseded ones available for audit.

In [Machines of Loving Grace](https://darioamodei.com/essay/machines-of-loving-grace), Dario Amodei considers powerful AI possible as early as 2026 while allowing a much longer wait. Return a submission describing this as a promise by year-end for correction. The end of 2026 alone cannot refute the original claim.

## Sampling

**Community** accepts findings from any verifiable public source. Accepted records appear in the feed, search and speaker history.

**Monitored** covers a predeclared panel of speakers and sources. Editors record the period, inclusion criteria and every scheduled check, including empty results and failures. Include routine remarks. Only this stream moves the clock. When monitoring independently confirms a community discovery, link it to the run and preserve contributor credit and the original ID.

Version panel membership. Show roles and organizations at the statement date, languages, source availability and gaps. Mark membership changes on the chart. Reprints and translations never add votes.

## Pilot methodology v0

The model proposes integer scores and reasons per axis. Code validates ranges and sums the values. Record direction separately as euphoria, fear, anti-hype, neutral or mixed. Opposing emotions cannot cancel each other out.

| Axis | Maximum | Scale endpoints |
| --- | ---: | --- |
| Scope | 25 | Local task → all of society |
| Magnitude | 20 | Minor improvement → disappearance of an industry |
| Urgency | 15 | No indication of proximity → immediate turning point |
| Certainty | 15 | Conditional scenario → inevitability |
| Lack of support | 15 | Verifiable grounds → unsupported certainty |
| Emotional intensity | 10 | Calm description → pressure through fear or excitement |

Missing context needs review. Brevity alone carries no penalty. Provide low, medium and high examples per axis. Check for double counting during calibration.

### From statements to the clock

Use seven complete UTC days by statement date. Average unique statements for each active speaker, then average the speaker means to obtain I. Publish speaker and statement counts, missed checks and the share scoring at least 80. Ignore mention volume and follower counts. Compare a 90-day baseline once enough history exists.

Seconds until midnight equal `round(900 × (1 − I / 100))`. Round only at the end. I = 0 gives 23:45:00 and I = 100 gives 00:00:00. This symbolic clock stays still between updates.

In a synthetic example, one speaker scores 20 and 40, another 90. Their means of 30 and 90 give I = 60 and 23:54:00. Another hundred reposts leave the result unchanged. Two speakers are insufficient for a public reading.

The pilot requires at least five active speakers, ten unique statements and 80% successful scheduled checks. Below threshold, show “Insufficient data”, the reason and the last reliable reading date. Compare with yesterday’s window under the same version. Explain entries, exits, corrections and changes in active speakers. Recompute affected windows for late discoveries and mark revisions.

## Decision making

Contributors submit facts. The agent explains checks publicly and proposes scores. Eligibility rules constrain automatic merging. Editors handle ambiguity, disputes, corrections and methodology changes. The owner decides when to enable automation under the [MVP criteria](mvp.md).

Cards link to the source, PR, assessment and correction form. A dispute needs a record link and grounds. For material errors, editors temporarily remove the statement from calculations pending review and publish the outcome. Minimize excerpts before publication because Git history retains previous versions after removal requests.

## Beyond MVP

Track deadline shifts, resolve predictions with evidence and explore a prediction graveyard, public exports, widgets and digests. Assess representativeness before rankings. Reward verification and corrections independently of score.
