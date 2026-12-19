# CSP testing

The preview generates the policy in tools/phase03/headers.cjs. The static-site document default is

```text
default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self'; media-src 'self'; connect-src 'self'; frame-src 'none'; frame-ancestors 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; worker-src 'self'
```

Only pages/TrustedBy.html adds https://cdn.jsdelivr.net/npm/ to scripts for globe.gl and Three.js modules, and https://raw.githubusercontent.com/datasets/geo-boundaries-world-110m/main/countries.geojson to connections. The npm path allows more packages than currently used. Review self-hosting or an exact verified module graph before release. Same-origin fetch covers dictionaries. No script wildcard, inline script permission, eval, reusable nonce, blob, data or third-party frame grant was used. The scan found 389 style attribute matches and no static style blocks. Existing positioning, animation delays and runtime styles still need the style exception. Inventory by file and line is in [resource locations](RESOURCE_LOCATIONS.csv).

The local receiver /__local_report records only page path, directive, target origin or type, line and disposition. Do not publish that receiver. Account for console-only reports and privacy before choosing an approved staging endpoint. [MDN report-only guidance](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only).

1. [Original report-only](evidence/report-controls-2026-12-19T01-40-33-873Z/reports.jsonl) logged five events including three handler observations, one WARCOM script and one intentional inline control. Two homepage handler attributes moved to common.js. WARCOM now relies on its existing cache.js registration.
2. [Corrected report-only](evidence/report-controls-2026-12-19T01-42-51-946Z/reports.jsonl) reported only the deliberate frame and inline tests. The inline test ran. SAMEORIGIN remained active independently.
3. [Final enforcement](evidence/enforce-controls-2026-12-19T01-46-04-669Z/runs.json) blocked the other-port parent and the harmless inline flag. [Reports](evidence/enforce-controls-2026-12-19T01-46-04-669Z/reports.jsonl) contained only those two expected events. The globe library was available. Full third-party rendering and existing external framing contracts require staging confirmation. The test does not isolate which of the two frame controls caused rejection.

The standalone language fixture deliberately builds test frames with inline bootstrap code and a base element. It ran separately without the website policy. No fixture-specific permission was added to the site.