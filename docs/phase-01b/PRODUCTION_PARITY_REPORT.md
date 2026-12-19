# Production parity

Read-only GETs and decoded hashes are preserved in [production.json](evidence/production.json). This captures the pre-remediation comparison. The initial redirect records and the subsequent www responses are separate entries. Public pages, DNS, WordPress, Cloudflare and hosting were not changed.

| Resource | Finding | Decision |
|---|---|---|
| Homepage, About, Industrial, Healthcare, Infrastructure, Defense, TSPS and Contact | All eight return 200. Document versions differ from local | Confirm live edits before choosing the development source |
| language.js, i18n.js, language.css, en.json, es.content.json | Apex 301 to www, then 404 | Consistent with undeployed local functionality. Confirm rollout intent. Test scripts and dictionaries together |
| website-knowledge.js, website-search.js | Identical files. Seven interior pages reference them, homepage omits them | Resolve homepage parity on an approved release |
| assistant-replies.js, security.js, cache.js, performance.js, index.css | Same bytes | Availability does not establish initialization. Performance helper not integrated on samples |
| assistant.js, common.js, search.js, index.js | Different bytes | Preserve both versions until reviewed |
| sw.js | Identical before local icon correction | Current local worker intentionally differs |
| Ten article alternatives | Production 200 and equal to original local bytes | Corrected local URLs. Previous paths ended in 404 |
| Eight poster URLs and both EHRT cone names | Ended in 404 | Supplied locally. No remote repair attempted |
| Homepage MP4 | Live 2,162,398 bytes matches DellaGroup_Corporation(1).mp4. Primary local file 4,353,246 bytes | Both names were added together in 1776a39. Same source dimensions and shorter file size are consistent with a lower bitrate variant. No verified evidence of intentional deployment preference. Retain both |

HTTP on each host redirects to its respective HTTPS root. Both HTTPS homepage hashes match. A preferred hostname is unproven. Robots points at the www WordPress sitemap. The sampled page sitemap has 14 locations and no static /pages/ entries. This is compatible with mixed routing. No conclusion about active business functions follows from the sitemap alone.

The sampled static homepage returned Apache, gzip, Last-Modified Tue, 15 Dec 2026 08:31:17 GMT and Vary Accept-Encoding. CSP, report-only CSP, HSTS, nosniff, framing, referrer, permissions, Cache-Control and ETag headers were absent on that response. HTTPS validation succeeded. Hosting security, certificate renewal and CDN policy need administrative confirmation. See the original [header baseline](../phase-01/SECURITY_HEADERS_BASELINE.md).
