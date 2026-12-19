# Production comparison, 18 December 2026

Development base proposed for owner confirmation — the backed-up local working tree. Keep the deployed version independently. None of the divergent files can safely be dated from copy times alone. The December 17 local index.js URL versus December 14 live query suggests a later local integration but does not prove ancestry. No sync was performed.

[evidence/production.json](evidence/production.json) records URLs, UTC dates, statuses, decoded byte counts and SHA-256 pairs, nav hashes, document references and selected headers. [Redirect checks](evidence/redirects.txt) supersede initial pending redirection statuses for language paths.

| Resource | Classification | Evidence |
|---|---|---|
| /, About, Industrial, Healthcare, Infrastructure, Defense, Tsps, Contact | Different but version ownership unclear | All HTTP 200, all document and nav hashes differ |
| language.js, i18n.js, language.css | Missing in production | 301 to www followed by 404. Neither desktop nor mobile selector scripts linked on the eight live samples |
| en.json and es.content.json | Missing in production | Same redirect and 404 for these samples only |
| website-knowledge.js and website-search.js | Identical | Loaded by the seven interior pages, absent from live homepage markup. Local homepage includes both |
| assistant-replies.js | Identical | Integrated on all eight |
| assistant.js, common.js, search.js, index.js | Different but version ownership unclear | Integrated across samples, hashes differ |
| security.js | Identical | Included on home, Industrial, Healthcare, Infrastructure and Defense only in this sample |
| cache.js and sw.js | Identical | Both referenced across sampled pages |
| performance.js | Identical | Available, no integration observed on sampled pages |
| index.css | Identical | Homepage stylesheet |
| assets/video/DellaGroup_Corporation.mp4 | Different but version ownership unclear | Live 2,162,398 bytes matches local Corporation(1) variant by hash. Canonical local file 4,353,246 bytes |
| robots.txt and sitemap.xml | Missing locally | Production redirects to www WordPress resources |

## Routing and release decision

HTTP for each host redirects 301 to its own HTTPS root. Both HTTPS roots return 200 with identical decoded homepage hashes. There is no unique preferred host established by these requests. The eight tested static routes return 200 on the apex. The public robots file disallows /wp-admin/ and advertises https://www.della-group.com/wp-sitemap.xml. The redirected index contains seven entries. The sampled WordPress page sitemap contains 14 locations and no /pages/ entries. The previous routing finding persists.

These are signs of mixed routing, not proof of a shared filesystem or obsolete WordPress installation. Verify business workflows, authority, root paths, preferred host and redirects with [the hosting checklist](HOSTING_VERIFICATION.md). Keep WordPress, sitemap, robots and existing routes untouched. Review live-only edits and video choice before any promotion.

## Recheck

Run the compare task described in DEPLOYMENT_GUIDE.md in place of build. It refreshes production.json, so preserve a dated copy first. Requests are sequential with manual redirect handling. Check same-domain Location destinations separately with ordinary GET, recording status and public headers. Compare decoded content, not compressed length.
