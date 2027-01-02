# Deferred research ∙ Geesome publication

> **Historical snapshot from 80ba044.** All decisions, instructions, H1/H2 labels and checklists below are obsolete for the MVP. Follow [static publication](../publication.md). Only consider this material for [optional J1](../mvp.md#work) after I1 and public launch. Recheck every assumption, version, limit and observation against current systems before drawing conclusions. Partial checks used synthetic data. Production DNS, the public site and automated deployment were unverified. This record authorizes no operations or migration.

[Architecture](#architecture) · [Alternatives](#choice) · [Domain setup](#setup) · [Release and rollback](#release) · [Evidence and open questions](#checks)

<a id="architecture"></a>
## Architecture

Use **aihysteria.org** as the canonical domain for links and the sitemap. Redirect **aihysteria.fyi** to the same path and query over HTTPS. Test `https://aihysteria.fyi/people/demo/?year=2026` → `https://aihysteria.org/people/demo/?year=2026` without loops. Both zones require HTTPS.

```text
Git main + UTC snapshot date
  → Tools → static data/v1/ snapshot → Website → dist/
  → ZIP → Geesome API → pinned IPFS directory → CID verification
  → TXT update at _dnslink.aihysteria.org → public site checks

Visitor → aihysteria.org → Cloudflare → shared HTTPS entry point or Tunnel
  → Kubo Gateway with Host aihysteria.org → DNSLink → /ipfs/<CID>/
```

[Data](../../data/README.md) keeps facts and editorial decisions in Git. [Tools](../../tools/README.md) builds snapshots and manages releases. [Website](../../website/README.md) emits static HTML, CSS, JS and data files. Browsers read files such as `/data/v1/clock.json` without an application server. Each nested page needs its own index.html.

A future MCP interface to Tools could expose search, clock history, predictions and sources to agents, starting with local stdio. Browsers only need static files. A persistent MCP server would run separately from IPFS.

<a id="choice"></a>
## Alternatives

| Option | Benefit | Decision |
| --- | --- | --- |
| Add dist directly to IPFS | One tree CID and independent replicas | Possible uploader replacement. Keep administrative Kubo RPC access out of CI |
| Geesome storage + Kubo Gateway | Authenticated ZIP upload and directory extraction | MVP default subject to pin retention and domain isolation checks |
| Geesome Site Composition | Group feed, local tree and pin checks, transactional binding switch | Reserve for projects needing a group. AI Hysteria already generates the whole site |
| External Cloudflare DNSLink gateway | Delivery without maintaining HTTPS ingress | Fallback if our gateway fails. Block availability remains our responsibility |
| IPNS behind stable DNSLink | Version updates without DNS changes | Defer pending evaluation of key custody, record refresh and resolution latency |

[Site Composition](https://github.com/galtproject/geesome-node/blob/73fbf71e/app/modules/staticSiteGenerator/index.ts#L1069-L1094) adds a feed, changing the root. Custom code requires [approval for the exact final CID](https://github.com/galtproject/geesome-node/blob/73fbf71e/docs/isolated-site.md#approving-an-owner-authored-directory). Scripts may stop loading between root replacement and approval. Managed mode serves Geesome editor publications. Owner sites allow 4096 entries including directories, 128 MiB excluding the feed, 8 MiB per file and 1 MiB for root index.html. The [path allowlist](https://github.com/galtproject/geesome-node/blob/73fbf71e/app/modules/staticSiteGenerator/ownerSite.ts#L2-L12) excludes JSON and `_astro`.

The selected path needs no group, `/feed/`, generation calls or approve-owner. Leave these restrictions intact. Keep framework support and the project CLI in AI Hysteria. Check proxy and uploader limits separately.

<a id="setup"></a>
## Domain setup

[Geesome Compose](https://github.com/galtproject/geesome-node/blob/73fbf71e/docker-compose.yml#L132-L151) exposes the Kubo 0.42.0 HTTP gateway on 8080. [Example nginx](https://github.com/galtproject/geesome-node/blob/73fbf71e/bash/nginx.conf#L88-L111) routes to Express on 2082. Its [TXT handler](https://github.com/galtproject/geesome-node/blob/73fbf71e/app/modules/gateway/helpers.ts#L6-L9) queries the host itself and its [ordinary HTML policy](https://github.com/galtproject/geesome-node/blob/73fbf71e/app/modules/content/index.ts#L259-L266) restricts scripts. Preserve shared gateway protections.

**Once per infrastructure deployment.** Check actual addresses, Kubo settings, DNS access and HTTPS ingress. Reuse ingress if it preserves Host and isolates sites. Otherwise consider one [remotely managed Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/concepts/routing/) with cloudflared as a host service outside Compose. A possible same-host target is `http://127.0.0.1:8080`. Adding sites should require no per-site Docker edits, Geesome restarts or nginx changes.

**Per domain.** Add an explicit Cloudflare route to the shared gateway preserving the exact [HTTP Host](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/origin-parameters/#httphostheader). Set TXT `_dnslink.aihysteria.org` to `dnslink=/ipfs/<CID>`. Configure the .fyi redirect separately. [DNSLink](https://docs.ipfs.tech/concepts/dnslink/) maps a name to a version. HTTPS and traffic routing require separate setup. Only the version pointer changes on release.

**Launch condition.** Verify that the application domain serves only its own tree. Block arbitrary `/ipfs/` and `/ipns/` content, service routes, RPC and direct port bypasses. Check unknown Host responses. Protect existing clients. Avoid global NoFetch or NoDNSLink changes for one site. If node policy needs per-host configuration or ingress protection is inadequate, pause onboarding and select isolated ingress or a dedicated DNSLink gateway. See [Kubo guidance](https://docs.ipfs.tech/how-to/websites-on-ipfs/dnslink-gateway/).

<a id="release"></a>
## Release and rollback

1. Run a trusted AI Hysteria job after main changes or daily UTC recalculation. Keep publication keys out of PR checks. Separate build and upload. Limit Geesome permissions and scope DNS access to the zone, using a single-record intermediary if needed.
2. Build clean dist from fixed Git SHA, date, methodology and panel versions. Check manifest.json, checksums and links. Exclude secrets, test records and unexpected files. ZIP the contents with index.html at the root.
3. Upload with Bearer authentication via multipart POST `/v1/user/save-file` with `file` and `driver=archive`. The [server](https://github.com/galtproject/geesome-node/blob/73fbf71e/app/modules/content/index.ts#L1233-L1255) extracts and saves the tree. Omit async for synchronous requests. For `async=true` poll POST `/v1/user/get-async-operation/:id` using asyncOperationId with a deadline. Reconcile unknown outcomes before retrying. The save-directory method reads a server-local path and cannot accept a remote CI upload.
4. Require Content of type directory. Use **content.storageId**, the directory CID, for DNS. Reject a numeric content.id, ZIP CID or manifestStorageId as substitutes. Verify recursive pinning, local readability of the entire tree, HTML, scripts, JSON and links by CID before switching. Keep the previous version on failure.
5. Serialize releases per domain. Verify freshness and the expected previous CID immediately before switching. Prevent older jobs from overwriting newer releases. Skip DNS writes for identical CIDs. Log release ID, SHA, snapshot date, rule versions, current and previous CID, status and results externally. Keep the final CID outside the tree that defines it.
6. Update TXT. Verify resolution, HTTPS, nested paths, MIME, browser JavaScript and data version on .org. Check the .fyi redirect. Account for TTL and resolver, CDN and browser caches. Revalidate stable HTML and JSON paths. Keep hashed assets compatible with older pages during transition. Clients may switch at different times.
7. For confirmed failures after switching, first rule out a newer release. Restore TXT to the previous verified pinned CID, repeat public checks, log the outcome and notify the maintainer. Define a route shutdown procedure before first launch.

The [geesome-libs client](https://github.com/galtproject/geesome-libs/blob/08ccb8d/src/GeesomeClient.ts#L446-L510) supports saveFile. Built-in polling may retry indefinitely during failures. CI needs a cancellable deadline. Extend the SDK only if necessary.

<a id="checks"></a>
## Evidence and open questions

| Check | Result | Limit |
| --- | --- | --- |
| Geesome Node 73fbf71e and client 08ccb8d | Code accepts ZIPs and saves directories. Client produced multipart with mock HTTP transport | No full production request |
| Kubo 0.42.0, one isolated container, simulated TXT, NoDNSLink=false and PublicGateways=null | Two test domains returned distinct HTML and JSON. Both returned 200 for /_astro/app.js and /people/demo/ | Offline HTTP behaviour only. Isolation remains unproven |
| Separate local DNSLink check | /people/demo → 301 → /people/demo/, missing path → 404. A → B → A changed and restored JSON and ETag | Real DNS delays unmeasured. SVG and robots.txt checked separately by CID |

Attach staging evidence to the plans before approving H1 and H2.

- [ ] **H1.** Upload a real ZIP via API and verify the full tree by CID. Confirm current and previous pins survive routine cleanup on a disposable node. Define release retention. Never test cleanup on production storage.
- [ ] **H1.** Check two bindings on one gateway, isolation, HTTPS, redirects and browser behaviour without per-site Compose changes. Record actual limits and recovery steps.
- [ ] **H2.** Measure release and rollback A → B → A with caches. Test retries, concurrent jobs, lost responses and failure before TXT update. Compare timing with [pilot criteria](../mvp.md#release).
- [ ] **Operations.** Evaluate an independent second pin and backup gateway. A single server remains a point of failure. [Pinning](https://docs.ipfs.tech/concepts/persistence/) protects against local garbage collection. Server availability still needs monitoring. Unpinning leaves distributed copies intact.
