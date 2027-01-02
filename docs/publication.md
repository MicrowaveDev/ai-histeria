# Static publication

[H1 and H2](mvp.md#work) will publish one static artifact on an ordinary server. This is a plan. The build, deployment and production domains remain unverified.

[Architecture](#architecture) · [Release and rollback](#release) · [Acceptance checks](#checks)

<a id="architecture"></a>
## Architecture

GitHub Actions will build on changes to main and daily at the UTC cutoff. Pin the Git SHA, snapshot date, methodology and panel versions. [Tools](../tools/README.md) validates [Data](../data/README.md) and exports a dated snapshot. [Website](../website/README.md) builds Astro in static mode from that snapshot. Neither step needs publication credentials, model calls or access to the target server.

Publish the contents of `dist/` unchanged. Include root and nested `index.html` files, hashed assets and the snapshot under `/data/v1/`. The same artifact must work on a local static server and on nginx without rebuilding or running an application backend. Keep the release inventory of paths and checksums outside the web root.

Use `https://aihysteria.org/` for canonical links and the sitemap. Serve both domains over HTTPS with valid certificates. Redirect HTTP and all requests for `aihysteria.fyi` permanently to the fixed HTTPS canonical origin, preserving path and query. For example, `https://aihysteria.fyi/people/demo/?year=2026` must resolve to `https://aihysteria.org/people/demo/?year=2026` without a loop.

<a id="release"></a>
## Release and rollback

1. **Validate locally.** Check the snapshot manifest, versions, checksums, internal links and rendered values. Reject synthetic records, secrets, symlinks and unexpected files. Bind the complete inventory to the trusted build and pass it with the artifact to a separate deployment job. PR checks have no deployment access.
2. **Stage a new release.** Only the trusted deployment job receives a restricted SSH key. Verify the server host key. Use rsync over SSH to copy the contents of `dist/` into a fresh `releases/<release-id>/` outside the active tree. Never sync into the served directory. Compare every remote file with the inventory and test the staged site privately. A failed transfer or check leaves the current release intact.
3. **Activate once.** Serialize switches and rollbacks under a server lock. Recheck the intended main revision, cutoff and expected current release. Reject superseded jobs. Treat verified releases as immutable. Point nginx at a stable `current` symlink and atomically rename a temporary sibling link over it on the same filesystem. Retain the previous verified directory. No DNS update is involved.
4. **Verify publicly.** Repeat the HTTPS checks below against the expected SHA, date and file hashes. Revalidate HTML and JSON at stable URLs. Keep older hashed assets available across switches in both directions. Clients must detect mixed snapshot versions and refetch before displaying results.
5. **Recover safely.** On a lost response inspect the live pointer and public version before retrying. Skip a duplicate activation. On confirmed failure, under the same lock restore the previous verified link atomically only if the failed release is still current. Repeat public checks against the restored inventory. If no good release exists, use a pretested maintenance page. Alert the maintainer on failure and escalate any unsuccessful recovery.

Log release ID, previous target, SHA, cutoff, rule versions, inventory digest, timings and outcomes outside the public tree. Reconcile accepted records daily. Define retention and recovery from server loss in the H2 runbook before launch.

<a id="checks"></a>
## Acceptance checks

- **H1 · Static build and deployment verification.** Build twice with fixed inputs and compare exports. Serve the same artifact locally and on staging. Confirm that a corrupt snapshot or incomplete transfer stops activation. Check HTTPS, canonical links, the .fyi example, deep links, a real 404, asset and JSON MIME types, browser scripts, `/data/v1/manifest.json` and `/data/v1/clock.json`.
- **H2 · Automated deployment and rollback.** On staging exercise consecutive merges, daily builds without a merge, out-of-order jobs, interrupted uploads and retries after lost responses. Inject a post-switch failure and record A → B → A with cold and warm caches and a tab left open. Compare served HTML, assets and JSON with each expected release. Show that a delayed rollback cannot overwrite a newer release. Attach logs and timings to the [pilot evidence](mvp.md#release).

## After launch

The MVP requires no Geesome, IPFS or DNSLink. Only after I1 and public launch may the owner choose J1 to reassess [historical research](research/geesome-publication.md). Any migration requires a separate decision and plan.
