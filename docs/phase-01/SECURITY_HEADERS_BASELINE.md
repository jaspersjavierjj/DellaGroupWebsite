# Production HTTP baseline

18 December 2026. [Exact selected headers for each initial GET](evidence/production.json) and [www language destinations](evidence/redirects.txt). Null means absent in that response. The JSON timing is time to response headers in the comparison client, not browser TTFB.

| Request | Status | Content-Type | Encoding | Last-Modified GMT | Length header |
|---|---|---|---|---|---|
| / | 200 | text/html | gzip | Tue, 15 Dec 2026 08:31:17 | 7297 |
| /assets/css/index.css | 200 | text/css | gzip | Thu, 10 Dec 2026 08:20:32 | absent |
| /assets/js/common.js | 200 | text/javascript | gzip | Sat, 24 Oct 2026 02:22:23 | 7695 |
| /assets/video/DellaGroup_Corporation.mp4 | 200 | video/mp4 | absent | Sat, 05 Sep 2026 02:36:38 | 2162398 |
| /assets/languages/en.json and es.content.json | 301 then 404 | text/html error | gzip at destination | no usable dictionary | see evidence |

Both HTTP roots returned 301 to the corresponding HTTPS host. Ordinary TLS verification succeeded on both hosts. Certificate expiration, renewal, complete chain and protocol support require provider inspection. Server identifies Apache. No version was established. Homepage Vary was Accept-Encoding.

The sampled homepage lacked Content-Security-Policy, Content-Security-Policy-Report-Only, Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, Cache-Control, ETag and the inspected Access-Control response fields. No frame-ancestors directive was available. The JSON destinations instead served HTML 404s with Cache-Control and a private-state-token Permissions-Policy, transcribed in redirects.txt. This does not protect the static homepage. No successful production translation JSON baseline was possible.

An absent CORS grant does not establish a defect for same-origin assets. HTML framing policy is primarily relevant to documents. Missing ETag does not preclude Last-Modified validation. No TLS or response policy changes were made. Verify server and CDN overrides separately.
