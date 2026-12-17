# LibertyMap roadmap

v0.2 is static: bundled archive snapshot, no backend, no outbound actions. Everything below is **not built**. Items marked **backend** need a server, a database or authenticated users and cannot be done honestly as a static site.

## Next (static, no backend)

- **The video** in place of the placeholder image.
- **Statutory tax rates** (personal income, corporate, VAT) per country, once a dataset with a redistributable licence is chosen; they matter most for choosing a domicile.
- **Compare two countries** side by side.
- **Connect to the Liberland archive** as the data source, producing `src/data/countries.json` in the same shape.
- **Liberland Global Footprint records**: only entries with a primary source and a named reviewer.
- Signed snapshot releases (hash of `snapshot-manifest.json` in the release notes).

## Later

| Feature | Needs | Notes |
|---|---|---|
| Verified parliamentary records (votes, bills, speeches) | **backend** (scheduled ingestion, storage, provenance per record) | Start with official open-data feeds of the parliament; no scraping at page load. |
| Internal briefs with human approval | **backend** + auth + audit log | AI drafts, a named human approves and sends. The app itself never contacts politicians or third parties. |
| GovTech catalogue | static at first; **backend** for vendor self-service | Listing ≠ endorsement; vendors verified by a person. |
| Policy archive (RAG over sources) | **backend** (vector store, model API, keys server-side) | Answers must cite retrievable sources. |
| Merits / task board | **backend** + identity | Manual verification first. No promises of citizenship or e-residency from the app. |
| Elections | **backend**; chain choice deferred | No blockchain stack is chosen until the V2 architecture is confirmed. No on-chain writes from v0.x. |
| Media / explainer generation | **backend** (rendering jobs) | Human review before publication. |
| Mailing list storage | provider or **backend** | v0.1 hands off to a configured provider or the visitor's mail app. |

## Guardrails that stay

No IP storage or geolocation by default (country choice first); no automated outreach; no messages sent on anyone's behalf; annual data never labelled real-time; missing data never shown as zero; institutions named only as sources.
